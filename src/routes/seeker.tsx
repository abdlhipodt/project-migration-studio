import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

import { AccountDashboardShell } from "@/components/dashboard/AccountDashboardShell";
import { dashLink, dashLinkActive } from "@/components/dashboard/DashboardShell";
import { useFinishRegistrationUploads } from "@/components/dashboard/useSeekerData";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/seeker")({
  head: () =>
    pageHead("حساب الباحث عن عمل | جسر JISR", "لوحة الباحث عن عمل في جسر.", { noindex: true }),
  component: Layout,
});

function Layout() {
  useFinishRegistrationUploads();
  return (
    <AccountDashboardShell
      area="حساب الباحث عن عمل"
      accountType="job_seeker"
      nav={
        <>
          <Link
            to="/seeker"
            activeOptions={{ exact: true }}
            className={dashLink}
            activeProps={dashLinkActive}
          >
            لوحة المتابعة
          </Link>
          <Link to="/seeker/profile" className={dashLink} activeProps={dashLinkActive}>
            الملف المهني
          </Link>
        </>
      }
    >
      <Outlet />
    </AccountDashboardShell>
  );
}
