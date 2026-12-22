import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";
import { getSupabaseClient } from "@/lib/supabase";
import { validateFields, type FieldRule } from "@/lib/validation";

import { TextField } from "./fields";

const INITIAL = { password: "", confirmation: "" };
type Key = keyof typeof INITIAL;
const RULES: Record<Key, FieldRule> = {
  password: { required: true, minLength: 8 },
  confirmation: { required: true },
};

/** Sets a new password only inside the recovery session created by Supabase's email link. */
export function PasswordResetForm() {
  const [phase, setPhase] = useState<"checking" | "ready" | "invalid">("checking");
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseClient();
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const hasRecoveryHash = hash.get("type") === "recovery";
    const hasRecoveryCode = new URLSearchParams(window.location.search).has("code");
    if (!hasRecoveryHash && !hasRecoveryCode) {
      setPhase("invalid");
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) {
        setPhase("ready");
      }
    });
    void supabase.auth.getSession().then(({ data: sessionData }) => {
      if (active) setPhase(sessionData.session ? "ready" : "invalid");
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const field = (name: Key) => ({
    value: values[name],
    onChange: (value: string) => {
      setValues((previous) => ({ ...previous, [name]: value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
      setError(null);
    },
    error: errors[name],
    required: true,
  });

  const submit = async () => {
    const found = validateFields(values, RULES, ["password", "confirmation"]);
    if (values.confirmation && values.password !== values.confirmation) {
      found.confirmation = "كلمتا المرور غير متطابقتين.";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setPending(true);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      const { error: updateError } = await supabase.auth.updateUser({ password: values.password });
      if (updateError) throw updateError;
      await supabase.auth.signOut();
      setDone(true);
    } catch (cause) {
      setError(authErrorMessage(cause, "تعذر تحديث كلمة المرور. اطلب رابطًا جديدًا وحاول مجددًا."));
    } finally {
      setPending(false);
    }
  };

  if (phase === "checking") return <p role="status">جارٍ التحقق من رابط الاستعادة...</p>;
  if (phase === "invalid") {
    return (
      <div className="space-y-6">
        <Notice>رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا للمتابعة.</Notice>
        <Link to="/forgot-password" className={cta("primary")}>
          طلب رابط جديد
          <ArrowLeft />
        </Link>
      </div>
    );
  }
  if (done) {
    return (
      <div className="space-y-6">
        <Notice>تم تحديث كلمة المرور. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.</Notice>
        <Link to="/login" className={cta("primary")}>
          تسجيل الدخول
          <ArrowLeft />
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="space-y-7"
    >
      <TextField
        label="كلمة المرور الجديدة"
        {...field("password")}
        type="password"
        autoComplete="new-password"
        ltr
        hint="ثمانية أحرف على الأقل."
      />
      <TextField
        label="تأكيد كلمة المرور الجديدة"
        {...field("confirmation")}
        type="password"
        autoComplete="new-password"
        ltr
      />
      {error ? (
        <p role="alert" className="font-medium text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={`w-full sm:w-auto ${cta("primary")}`}>
        {pending ? "جارٍ تحديث كلمة المرور..." : "حفظ كلمة المرور الجديدة"}
        <ArrowLeft />
      </button>
    </form>
  );
}
