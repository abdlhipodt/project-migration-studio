import type { User } from "@supabase/supabase-js";

import {
  formToProfileUpdate,
  PROFILE_COLUMNS,
  profileCompletion,
  readPendingProfile,
} from "@/lib/seeker-data";
import { getSupabaseClient } from "@/lib/supabase";

export const ACCOUNT_TYPES = ["job_seeker", "employer"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export type AccountProfile = {
  id: string;
  full_name: string;
  phone: string | null;
  account_type: AccountType;
};

/** Only the two public account kinds accepted by the existing database constraint. */
export function readAccountType(value: unknown): AccountType | null {
  return value === "job_seeker" || value === "employer" ? value : null;
}

export function dashboardPath(accountType: AccountType) {
  return accountType === "job_seeker" ? "/seeker" : "/employer";
}

function metadataText(user: User, key: string) {
  const value = user.user_metadata[key];
  return typeof value === "string" ? value.trim() : "";
}

async function ensureRelatedProfile(user: User, accountType: AccountType) {
  const supabase = getSupabaseClient();

  if (accountType === "job_seeker") {
    // Details from the five-step registration wait in sign-up metadata until this first
    // authenticated visit. They fill a missing or still-empty row once and never replace saved data.
    const pending = readPendingProfile(user.user_metadata["candidate_profile"]);
    const details = pending ? formToProfileUpdate(pending) : {};
    const { data, error } = await supabase
      .from("candidate_profiles")
      .select(PROFILE_COLUMNS)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      const { error: insertError } = await supabase
        .from("candidate_profiles")
        .insert({ user_id: user.id, ...details });
      if (insertError) throw insertError;
    } else if (pending && profileCompletion(data).filled === 0) {
      const { error: updateError } = await supabase
        .from("candidate_profiles")
        .update({ ...details, updated_at: new Date().toISOString() })
        .eq("user_id", user.id);
      if (updateError) throw updateError;
    }
    if (pending) {
      // Best effort: the details are in the table now, so they no longer need to ride in the session.
      await supabase.auth.updateUser({ data: { candidate_profile: null } }).catch(() => undefined);
    }
    return;
  }

  const { data, error } = await supabase
    .from("employer_profiles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    const organizationName = metadataText(user, "organization_name");
    if (!organizationName) throw new Error("ACCOUNT_SETUP_REQUIRED");
    const { error: insertError } = await supabase.from("employer_profiles").insert({
      user_id: user.id,
      organization_name: organizationName,
      contact_person: metadataText(user, "contact_person") || null,
    });
    if (insertError) throw insertError;
  }
}

/**
 * Creates the profile after Supabase has authenticated the user. Email confirmation means a
 * first sign-up usually has no session yet, so the allow-listed details travel in user metadata
 * and are inserted only after sign-in, when the existing owner-only policies permit them.
 * Existing profiles are never overwritten, including their account type.
 */
export async function ensureAccountProfile(user: User): Promise<AccountProfile> {
  const supabase = getSupabaseClient();
  const { data: existing, error: readError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, account_type")
    .eq("id", user.id)
    .maybeSingle();
  if (readError) throw readError;

  if (existing) {
    const accountType = readAccountType(existing.account_type);
    if (!accountType) throw new Error("ACCOUNT_SETUP_REQUIRED");
    await ensureRelatedProfile(user, accountType);
    return { ...existing, account_type: accountType };
  }

  const accountType = readAccountType(user.user_metadata["account_type"]);
  const fullName = metadataText(user, "full_name");
  if (!accountType || !fullName) throw new Error("ACCOUNT_SETUP_REQUIRED");

  const { error: insertError } = await supabase.from("profiles").insert({
    id: user.id,
    full_name: fullName,
    phone: metadataText(user, "phone") || null,
    account_type: accountType,
  });
  if (insertError) throw insertError;

  await ensureRelatedProfile(user, accountType);
  return { id: user.id, full_name: fullName, phone: metadataText(user, "phone") || null, account_type: accountType };
}

/** Arabic messages for expected Supabase Auth and profile errors; raw provider details stay hidden. */
export function authErrorMessage(error: unknown, fallback = "تعذر إتمام العملية. حاول مرة أخرى.") {
  const value = (error ?? {}) as { code?: string; message?: string; status?: number };
  const code = value.code ?? "";
  const message = value.message ?? "";

  if (message === "ACCOUNT_SETUP_REQUIRED") {
    return "الحساب موجود لكن بياناته غير مكتملة. تواصل معنا لاستكمال إعداد الحساب.";
  }
  if (code === "invalid_credentials") return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  if (code === "email_not_confirmed") {
    return "لم يُؤكَّد البريد الإلكتروني بعد. افتح رسالة التأكيد ثم حاول تسجيل الدخول مجددًا.";
  }
  if (code === "user_already_exists" || code === "email_exists" || code === "23505") {
    return "يوجد حساب مرتبط بهذه البيانات بالفعل. جرّب تسجيل الدخول أو استعادة كلمة المرور.";
  }
  if (code === "weak_password") return "كلمة المرور ضعيفة. اختر كلمة أطول وأصعب في التخمين.";
  if (code === "invalid_email" || code === "validation_failed") {
    return "تحقق من البريد الإلكتروني والبيانات المدخلة ثم حاول مجددًا.";
  }
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || value.status === 429) {
    return "محاولات كثيرة خلال وقت قصير. انتظر قليلًا ثم حاول مجددًا.";
  }
  if (["otp_expired", "flow_state_expired", "session_not_found", "invalid_grant"].includes(code)) {
    return "رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.";
  }
  if (code === "same_password") return "اختر كلمة مرور جديدة تختلف عن كلمة المرور الحالية.";
  if (message === "account_type is immutable") {
    return "نوع الحساب ثابت بعد إنشائه ولا يمكن تغييره.";
  }
  if (code === "42501" || /permission denied|row-level security/i.test(message)) {
    return "تعذر الوصول إلى بيانات الحساب بسبب صلاحيات القراءة أو الحفظ. أعد المحاولة بعد إصلاح الصلاحيات.";
  }
  if (/failed to fetch|networkerror|network request failed|fetch failed/i.test(message)) {
    return "تعذر الاتصال بالخدمة. تحقق من الإنترنت؛ بياناتك في النموذج لم تُحذف، ثم أعد المحاولة.";
  }
  return fallback;
}
