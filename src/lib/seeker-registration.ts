import type { AccountProfile } from "@/lib/auth";
import {
  registrationToProfileForm,
  updateCandidateProfile,
  type RegistrationProfileInput,
} from "@/lib/seeker-data";
import { getSupabaseClient } from "@/lib/supabase";

export type SeekerRegistrationValues = RegistrationProfileInput &
  Record<"fullName" | "phone" | "email", string>;

/** A failure whose message is already written for the visitor. */
export class RegistrationError extends Error {}

/**
 * Creates the job seeker account. The password goes only to Supabase Auth. The profile answers
 * travel as sign-up metadata, because the owner-only policies accept no row before the email is
 * confirmed; `ensureAccountProfile` writes them on the first sign-in.
 */
export async function signUpSeeker(
  values: SeekerRegistrationValues,
  password: string,
  emailRedirectTo: string,
) {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email: values.email.trim(),
    password,
    options: {
      emailRedirectTo,
      data: {
        account_type: "job_seeker",
        full_name: values.fullName.trim(),
        phone: values.phone.trim(),
        candidate_profile: registrationToProfileForm(values),
      },
    },
  });
  if (error) throw error;
  return { hasSession: Boolean(data.session) };
}

/**
 * Saves the registration for an account that is already signed in. It only updates the rows that
 * account owns and never inserts, so a second registration cannot create a second profile.
 */
export async function saveRegistrationForAccount(
  profile: AccountProfile,
  values: SeekerRegistrationValues,
) {
  if (profile.account_type !== "job_seeker") {
    throw new RegistrationError("هذا التسجيل مخصص لحسابات الباحثين عن عمل فقط.");
  }
  const fullName = values.fullName.trim();
  const phone = values.phone.trim() || null;
  if (fullName !== profile.full_name || phone !== profile.phone) {
    const { data, error } = await getSupabaseClient()
      .from("profiles")
      .update({ full_name: fullName, phone, updated_at: new Date().toISOString() })
      .eq("id", profile.id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("ACCOUNT_SETUP_REQUIRED");
  }
  return updateCandidateProfile(profile.id, registrationToProfileForm(values));
}
