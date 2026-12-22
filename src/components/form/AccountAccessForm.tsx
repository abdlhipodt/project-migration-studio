import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { cta, textLink } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage, dashboardPath } from "@/lib/auth";
import { getSupabaseClient } from "@/lib/supabase";
import { validateFields, type FieldRule } from "@/lib/validation";

import { ChoiceField, TextField } from "./fields";

const ACCOUNT_TYPES = ["باحث عن عمل", "صاحب عمل"] as const;
const MODES = ["تسجيل الدخول", "حساب جديد"] as const;
const AUTH_METHODS = ["البريد الإلكتروني", "رقم الهاتف"] as const;

const INITIAL = { fullName: "", orgName: "", contactName: "", email: "", password: "" };
type Key = keyof typeof INITIAL;

const RULES: Partial<Record<Key, FieldRule>> = {
  fullName: { required: true, maxLength: 120 },
  orgName: { required: true, maxLength: 160 },
  contactName: { required: true, maxLength: 120 },
  email: { required: true, kind: "email" },
  password: { required: true, minLength: 8 },
};
const LOGIN_RULES: Partial<Record<Key, FieldRule>> = {
  email: { required: true, kind: "email" },
  password: { required: true },
};

/** Email sign-up and sign-in. Phone remains visible but waits for an external SMS provider. */
export function AccountAccessForm() {
  const navigate = useNavigate();
  const { status, profile, refresh, signOut } = useAuth();
  const [accountType, setAccountType] = useState<string>(ACCOUNT_TYPES[0]);
  const [mode, setMode] = useState<string>(MODES[0]);
  const [method, setMethod] = useState<string>(AUTH_METHODS[0]);
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isEmployer = accountType === ACCOUNT_TYPES[1];
  const isNew = mode === MODES[1];
  const isEmail = method === AUTH_METHODS[0];
  const accountTypeId = isEmployer ? "employer" : "job_seeker";

  useEffect(() => {
    if (!pending && !error && !notice && status === "signed_in" && profile) {
      void navigate({ to: dashboardPath(profile.account_type) });
    }
  }, [status, profile, pending, error, notice, navigate]);

  const field = (name: Key) => ({
    value: values[name],
    onChange: (value: string) => {
      setValues((previous) => ({ ...previous, [name]: value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
      setError(null);
      setNotice(null);
    },
    error: errors[name],
    required: true,
  });

  const resetFeedback = () => {
    setErrors({});
    setError(null);
    setNotice(null);
  };

  const submit = async () => {
    const names: readonly Key[] = isNew
      ? [...(isEmployer ? (["orgName", "contactName"] as const) : (["fullName"] as const)), "email", "password"]
      : ["email", "password"];
    const found = validateFields(values, isNew ? RULES : LOGIN_RULES, names);
    setErrors(found);
    if (Object.keys(found).length) return;

    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const supabase = getSupabaseClient();
      if (isNew) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: values.email.trim(),
          password: values.password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              account_type: accountTypeId,
              full_name: isEmployer ? values.contactName.trim() : values.fullName.trim(),
              organization_name: isEmployer ? values.orgName.trim() : null,
              contact_person: isEmployer ? values.contactName.trim() : null,
            },
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          const result = await refresh();
          if (!result.profile) {
            setError(result.error ?? "تعذر تجهيز بيانات الحساب. أعد المحاولة.");
            return;
          }
          await navigate({ to: dashboardPath(result.profile.account_type) });
        } else {
          setNotice(
            "إذا لم يكن هذا البريد مسجلًا، فستصلك رسالة لتأكيد الحساب. افتحها ثم سجّل الدخول. إذا كان لديك حساب بالفعل، استخدم تسجيل الدخول أو استعادة كلمة المرور.",
          );
        }
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });
      if (signInError) throw signInError;
      const result = await refresh();
      if (!result.profile) {
        setError(result.error ?? "تعذر قراءة بيانات الحساب. أعد المحاولة.");
        return;
      }
      const nextProfile = result.profile;
      if (nextProfile.account_type !== accountTypeId) {
        setError("نوع الحساب المختار لا يطابق الحساب المسجل. اختر النوع الصحيح ثم أعد المحاولة.");
        await signOut();
        return;
      }
      await navigate({ to: dashboardPath(nextProfile.account_type) });
    } catch (cause) {
      setError(
        authErrorMessage(
          cause,
          isNew ? "تعذر إنشاء الحساب. حاول مرة أخرى." : "تعذر تسجيل الدخول. حاول مرة أخرى.",
        ),
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (isEmail && !pending) void submit();
      }}
      className="space-y-7"
    >
      <ChoiceField
        label="نوع الحساب"
        required
        value={accountType}
        onChange={(value) => {
          setAccountType(value);
          resetFeedback();
        }}
        options={ACCOUNT_TYPES}
      />
      <ChoiceField
        label="ماذا تريد؟"
        required
        value={mode}
        onChange={(value) => {
          setMode(value);
          resetFeedback();
        }}
        options={MODES}
      />
      <ChoiceField
        label="طريقة الدخول"
        required
        value={method}
        onChange={(value) => {
          setMethod(value);
          resetFeedback();
        }}
        options={AUTH_METHODS}
      />

      {!isEmail ? (
        <Notice>
          التسجيل برقم الهاتف وكلمة المرور مؤجل حتى تفعيل مزوّد رسائل SMS في Supabase. يمكنك الآن
          استخدام البريد الإلكتروني وكلمة المرور.
        </Notice>
      ) : (
        <>
          {isNew ? (
            isEmployer ? (
              <>
                <TextField label="اسم الجهة" {...field("orgName")} autoComplete="organization" />
                <TextField label="اسم مسؤول التواصل" {...field("contactName")} autoComplete="name" />
              </>
            ) : (
              <TextField label="الاسم الكامل" {...field("fullName")} autoComplete="name" />
            )
          ) : null}
          <TextField
            label="البريد الإلكتروني"
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            ltr
            placeholder="name@example.com"
          />
          <TextField
            label="كلمة المرور"
            {...field("password")}
            type="password"
            autoComplete={isNew ? "new-password" : "current-password"}
            ltr
            {...(isNew ? { hint: "ثمانية أحرف على الأقل." } : {})}
          />
          {!isNew ? (
            <div>
              <Link to="/forgot-password" className={`${textLink} text-navy`}>
                نسيت كلمة المرور؟
              </Link>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="font-medium text-destructive">
              {error}
            </p>
          ) : null}
          {notice ? <Notice>{notice}</Notice> : null}
          <button type="submit" disabled={pending} className={`w-full sm:w-auto ${cta("primary")}`}>
            {pending ? "جارٍ الاتصال بالحساب..." : isNew ? "إنشاء حساب" : "تسجيل الدخول"}
            <ArrowLeft />
          </button>
        </>
      )}

      <div className="border-t border-navy/15 pt-6 text-sm">
        <p className="text-muted-foreground">بعد تسجيل الدخول يمكنك الانتقال إلى لوحة حسابك:</p>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/seeker" className={`${textLink} text-navy`}>
            لوحة الباحث عن عمل
            <ArrowLeft />
          </Link>
          <Link to="/employer" className={`${textLink} text-navy`}>
            لوحة صاحب العمل
            <ArrowLeft />
          </Link>
        </div>
      </div>
    </form>
  );
}
