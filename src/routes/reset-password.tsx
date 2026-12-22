import { createFileRoute } from "@tanstack/react-router";

import { PasswordResetForm } from "@/components/form/PasswordResetForm";
import { container, PageIntro, PageShell } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead("إعادة تعيين كلمة المرور | جسر JISR", "اختر كلمة مرور جديدة لحساب جسر.", {
      noindex: true,
    }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="الحسابات"
        title="إعادة تعيين كلمة المرور"
        intro="استخدم الرابط الذي وصلك بالبريد، ثم اختر كلمة مرور جديدة لحسابك."
      />
      <div className={`${container} pb-20 lg:pb-28`}>
        <div className="max-w-xl">
          <PasswordResetForm />
        </div>
      </div>
    </PageShell>
  );
}
