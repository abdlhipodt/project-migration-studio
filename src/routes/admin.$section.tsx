import { createFileRoute, notFound } from "@tanstack/react-router";

import { CandidateFilters } from "@/components/dashboard/CandidateFilters";
import { DashTitle, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { ADMIN_SECTIONS } from "@/lib/admin-sections";
import { CANDIDATE_STATUSES } from "@/lib/domain";

export const Route = createFileRoute("/admin/$section")({
  beforeLoad: ({ params }) => {
    if (!ADMIN_SECTIONS.some((section) => section.id === params.section)) throw notFound();
  },
  component: AdminSection,
});

function AdminSection() {
  const { section: id } = Route.useParams();
  const section = ADMIN_SECTIONS.find((entry) => entry.id === id);
  if (!section) return null;
  const withCandidates = section.id === "seekers" || section.id === "matching";

  return (
    <>
      <DashTitle title={section.label} description={section.description} />

      {withCandidates ? (
        <Panel title="البحث والتصفية">
          <CandidateFilters />
        </Panel>
      ) : null}

      <Panel title={withCandidates ? "النتائج" : "السجلات"} aside="0">
        <EmptyState
          title="لا توجد سجلات"
          text="لا تُعرض هنا بيانات تجريبية. تظهر السجلات الفعلية بعد تفعيل الحسابات وقاعدة البيانات."
        />
      </Panel>

      <Panel title="ما يتضمنه هذا القسم">
        <ul>
          {section.holds.map((item, index) => (
            <li key={item} className="flex items-baseline gap-4 border-b border-navy/10 py-3">
              <span dir="ltr" className="font-latin text-lg text-teal-strong">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-navy">{item}</span>
            </li>
          ))}
        </ul>
      </Panel>

      {section.id === "seekers" ? (
        <Panel title="حالات المرشح">
          <ol className="grid gap-x-10 sm:grid-cols-2">
            {CANDIDATE_STATUSES.map((status, index) => (
              <li
                key={status.id}
                className="flex items-baseline gap-4 border-b border-navy/10 py-3"
              >
                <span dir="ltr" className="font-latin text-lg text-teal-strong">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-navy">{status.label}</span>
              </li>
            ))}
          </ol>
        </Panel>
      ) : null}
    </>
  );
}
