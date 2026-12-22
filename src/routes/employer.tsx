import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

import { AccountDashboardShell } from "@/components/dashboard/AccountDashboardShell";
import { dashLink, dashLinkActive } from "@/components/dashboard/DashboardShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/employer")({
  head: () => pageHead("حساب جهة العمل | جسر JISR", "لوحة جهة العمل في جسر.", { noindex: true }),
  component: Layout,
});

function Layout() {
  return (
    <AccountDashboardShell
      area="حساب جهة العمل"
      accountType="employer"
      nav={
        <>
          <Link
            to="/employer"
            activeOptions={{ exact: true }}
            className={dashLink}
            activeProps={dashLinkActive}
          >
            لوحة المتابعة
          </Link>
          <Link to="/employer/requests" className={dashLink} activeProps={dashLinkActive}>
            طلباتي
          </Link>
          <Link to="/employer/candidates" className={dashLink} activeProps={dashLinkActive}>
            المرشحون المحالون
          </Link>
          <Link to="/request-staff" className={dashLink} activeProps={dashLinkActive}>
            طلب جديد
          </Link>
        </>
      }
    >
      <Outlet />
    </AccountDashboardShell>
  );
}
