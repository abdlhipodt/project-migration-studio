import { createFileRoute } from "@tanstack/react-router";

import { AccountAccessForm } from "@/components/form/AccountAccessForm";
import { container, PageIntro, PageShell } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () =>
    pageHead("تسجيل الدخول | جسر JISR", "الدخول إلى حساب الباحث عن عمل أو صاحب العمل في جسر."),
  component: LoginPage,
});

function LoginPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="الحسابات"
        title="تسجيل الدخول"
        intro="حساب واحد لكل باحث عن عمل أو جهة عمل، لمتابعة الملف المهني أو طلبات الكوادر."
      />
      <div className={`${container} pb-20 lg:pb-28`}>
        <div className="max-w-xl">
          <AccountAccessForm />
        </div>
      </div>
    </PageShell>
  );
}
