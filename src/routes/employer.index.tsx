import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { DashTitle, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { cta, textLink } from "@/components/site/cta";

export const Route = createFileRoute("/employer/")({ component: EmployerDashboard });

function EmployerDashboard() {
  return (
    <>
      <DashTitle
        title="لوحة المتابعة"
        description="هنا تتابع جهتكم طلبات الكوادر والمرشحين المحالين إليها."
      />
      <Panel title="طلبات الكوادر" aside="0">
        <EmptyState
          title="لا توجد طلبات"
          text="بعد إرسال طلب تظهر هنا حالته: من «طلب جديد» إلى «جارٍ البحث عن مرشحين» ثم «أُحيل مرشحون»."
          action={
            <Link to="/request-staff" className={cta("primary", "md")}>
              اطلب كوادر بشرية
              <ArrowLeft />
            </Link>
          }
        />
      </Panel>
      <Panel
        title="المرشحون المحالون"
        aside={
          <Link to="/employer/candidates" className={`${textLink} text-navy`}>
            عرض الكل
          </Link>
        }
      >
        <EmptyState
          title="لم يُحل مرشحون بعد"
          text="تظهر هنا فقط ملفات المرشحين الذين أحالهم فريق جسر إلى جهتكم بعد موافقتهم. قاعدة بيانات المرشحين غير متاحة للتصفح."
        />
      </Panel>
      <Panel title="المقابلات" aside="0">
        <EmptyState
          title="لا توجد مقابلات"
          text="تظهر هنا المقابلات المجدولة وما ينتظر ملاحظاتكم."
        />
      </Panel>
    </>
  );
}
