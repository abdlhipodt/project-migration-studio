import { createFileRoute } from "@tanstack/react-router";

import { PasswordRecoveryForm } from "@/components/form/PasswordRecoveryForm";
import { container, PageIntro, PageShell } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/forgot-password")({
  head: () =>
    pageHead("استعادة كلمة المرور | جسر JISR", "اطلب رابطًا لإعادة تعيين كلمة مرور حساب جسر.", {
      noindex: true,
    }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="الحسابات"
        title="استعادة كلمة المرور"
        intro="أدخل بريدك الإلكتروني وسنرسل رابطًا آمنًا لإعادة تعيين كلمة المرور."
      />
      <div className={`${container} pb-20 lg:pb-28`}>
        <div className="max-w-xl">
          <PasswordRecoveryForm />
        </div>
      </div>
    </PageShell>
  );
}
