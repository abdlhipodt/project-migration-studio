import { createFileRoute, Link, Outlet, notFound } from "@tanstack/react-router";

import { DashboardShell, dashLink, dashLinkActive } from "@/components/dashboard/DashboardShell";
import { ADMIN_SECTIONS } from "@/lib/admin-sections";
import { getIsPreviewHost } from "@/lib/preview-host.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  // Staff screens stay off the published site until real sign-in and roles protect them.
  beforeLoad: async () => {
    if (!(await getIsPreviewHost())) throw notFound();
  },
  head: () => pageHead("إدارة جسر | جسر JISR", "لوحة إدارة جسر.", { noindex: true }),
  component: Layout,
});

function Layout() {
  return (
    <DashboardShell
      area="إدارة جسر"
      nav={
        <>
          <Link
            to="/admin"
            activeOptions={{ exact: true }}
            className={dashLink}
            activeProps={dashLinkActive}
          >
            نظرة عامة
          </Link>
          {ADMIN_SECTIONS.map((section) => (
            <Link
              key={section.id}
              to="/admin/$section"
              params={{ section: section.id }}
              className={dashLink}
              activeProps={dashLinkActive}
            >
              {section.label}
            </Link>
          ))}
        </>
      }
    >
      <Outlet />
    </DashboardShell>
  );
}
