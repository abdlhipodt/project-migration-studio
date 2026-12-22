import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";
import { getSupabaseClient } from "@/lib/supabase";
import { validateField } from "@/lib/validation";

import { TextField } from "./fields";

/** Requests a recovery link without revealing whether an email has an account. */
export function PasswordRecoveryForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  const submit = async () => {
    const validation = validateField(email, { required: true, kind: "email" });
    if (validation) {
      setError(validation);
      return;
    }
    setPending(true);
    setError(null);
    try {
      const { error: recoveryError } = await getSupabaseClient().auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${window.location.origin}/reset-password` },
      );
      if (recoveryError) throw recoveryError;
      setSent(true);
    } catch (cause) {
      setError(authErrorMessage(cause, "تعذر إرسال رابط الاستعادة. حاول مرة أخرى."));
    } finally {
      setPending(false);
    }
  };

  if (sent) {
    return (
      <Notice>
        إذا كان هذا البريد مسجلًا لدينا، فستصلك رسالة لإعادة تعيين كلمة المرور. تحقق أيضًا من مجلد
        الرسائل غير المرغوب فيها.
      </Notice>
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
        label="البريد الإلكتروني"
        required
        value={email}
        onChange={(value) => {
          setEmail(value);
          setError(null);
        }}
        type="email"
        inputMode="email"
        autoComplete="email"
        ltr
        placeholder="name@example.com"
      />
      {error ? (
        <p role="alert" className="font-medium text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={`w-full sm:w-auto ${cta("primary")}`}>
        {pending ? "جارٍ إرسال الرابط..." : "إرسال رابط الاستعادة"}
        <ArrowLeft />
      </button>
    </form>
  );
}
