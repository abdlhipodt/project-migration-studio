import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { DashTitle, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { cta } from "@/components/site/cta";
import { REQUEST_STATUSES } from "@/lib/domain";

export const Route = createFileRoute("/employer/requests")({ component: EmployerRequests });

function EmployerRequests() {
  return (
    <>
      <DashTitle
        title="طلباتي"
        description="طلبات الكوادر البشرية التي أرسلتها جهتكم وحالة كل طلب."
      />
      <Panel title="الطلبات" aside="0">
        <EmptyState
          title="لا توجد طلبات"
          text="تظهر هنا طلبات جهتكم فقط، مع المسمى الوظيفي والعدد المطلوب وتاريخ الإرسال."
          action={
            <Link to="/request-staff" className={cta("primary", "md")}>
              طلب جديد
              <ArrowLeft />
            </Link>
          }
        />
      </Panel>
      <Panel title="حالات الطلب">
        <ol className="grid gap-x-10 sm:grid-cols-2">
          {REQUEST_STATUSES.map((status, index) => (
            <li key={status.id} className="flex items-baseline gap-4 border-b border-navy/10 py-3">
              <span dir="ltr" className="font-latin text-lg text-teal-strong">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-navy">{status.label}</span>
            </li>
          ))}
        </ol>
      </Panel>
    </>
  );
}
