import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { DashboardShell, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage, dashboardPath, type AccountType } from "@/lib/auth";

/** Signed-in frame for seeker and employer areas; it never changes the stored account type. */
export function AccountDashboardShell({
  area,
  accountType,
  nav,
  children,
}: {
  area: string;
  accountType: AccountType;
  nav: ReactNode;
  children: ReactNode;
}) {
  const { status, profile, error, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setSigningOut(true);
    setActionError(null);
    try {
      await signOut();
      await navigate({ to: "/" });
    } catch (cause) {
      setActionError(authErrorMessage(cause, "تعذر تسجيل الخروج. حاول مرة أخرى."));
    } finally {
      setSigningOut(false);
    }
  };

  let content: ReactNode;
  if (status === "loading") {
    content = (
      <Panel title="الحساب">
        <EmptyState title="جارٍ التحقق من الحساب" text="لحظات ونعرض لوحة حسابك." />
      </Panel>
    );
  } else if (status === "signed_out") {
    content = (
      <Panel title="الدخول مطلوب">
        <EmptyState
          title="سجّل الدخول للمتابعة"
          text="هذه اللوحة مخصصة لصاحب الحساب فقط."
          action={
            <Link to="/login" className={cta("primary", "md")}>
              تسجيل الدخول
            </Link>
          }
        />
      </Panel>
    );
  } else if (error || !profile) {
    content = (
      <Panel title="بيانات الحساب">
        <Notice>{error ?? "تعذر قراءة بيانات الحساب."}</Notice>
        <button type="button" onClick={() => void refresh()} className={`mt-5 ${cta("outline", "md")}`}>
          إعادة المحاولة
        </button>
      </Panel>
    );
  } else if (profile.account_type !== accountType) {
    content = (
      <Panel title="نوع الحساب">
        <EmptyState
          title="هذا القسم لا يطابق نوع حسابك"
          text="نوع الحساب ثابت بعد إنشائه ولا يمكن تغييره من لوحة الحساب."
          action={
            <Link to={dashboardPath(profile.account_type)} className={cta("primary", "md")}>
              الانتقال إلى لوحة حسابي
            </Link>
          }
        />
      </Panel>
    );
  } else {
    content = children;
  }

  return (
    <DashboardShell
      area={area}
      nav={nav}
      liveAccount
      onSignOut={() => void handleSignOut()}
      signingOut={signingOut}
    >
      {actionError ? <Notice className="mb-6">{actionError}</Notice> : null}
      {content}
    </DashboardShell>
  );
}
