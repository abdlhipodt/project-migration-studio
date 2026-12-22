import { createFileRoute, Link } from "@tanstack/react-router";

import { DashTitle, Panel } from "@/components/dashboard/DashboardShell";
import { Notice } from "@/components/site/PageShell";
import { ADMIN_SECTIONS } from "@/lib/admin-sections";
import { CANDIDATE_STATUSES, REQUEST_STATUSES } from "@/lib/domain";

export const Route = createFileRoute("/admin/")({ component: AdminOverview });

function StatusList({ items }: { items: ReadonlyArray<{ id: string; label: string }> }) {
  return (
    <ol className="grid gap-x-10 sm:grid-cols-2">
      {items.map((status, index) => (
        <li
          key={status.id}
          className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-navy/10 py-3"
        >
          <span dir="ltr" className="font-latin text-lg text-teal-strong">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-navy">{status.label}</span>
          <span className="text-muted-foreground/70" aria-label="لا توجد بيانات">
            —
          </span>
        </li>
      ))}
    </ol>
  );
}

function AdminOverview() {
  return (
    <>
      <DashTitle title="نظرة عامة" description="ملخص التسجيلات والطلبات عند توفر بيانات فعلية." />
      <Notice className="mb-10">
        هذه اللوحة ظاهرة في المعاينة فقط، ومحجوبة عن الموقع المنشور إلى أن تُفعَّل حماية الدخول
        وصلاحيات المشرفين.
      </Notice>
      <Panel title="المرشحون حسب الحالة" aside="لا توجد بيانات بعد">
        <StatusList items={CANDIDATE_STATUSES} />
      </Panel>
      <Panel title="طلبات الكوادر حسب الحالة" aside="لا توجد بيانات بعد">
        <StatusList items={REQUEST_STATUSES} />
      </Panel>
      <Panel title="أقسام الإدارة">
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {ADMIN_SECTIONS.map((section) => (
            <li key={section.id} className="border-b border-navy/10 py-3">
              <Link
                to="/admin/$section"
                params={{ section: section.id }}
                className="link-underline pb-0.5 font-medium text-navy"
              >
                {section.label}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
