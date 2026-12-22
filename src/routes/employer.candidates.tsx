import { createFileRoute } from "@tanstack/react-router";

import { DashTitle, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { InterviewFeedbackForm } from "@/components/dashboard/InterviewFeedbackForm";

export const Route = createFileRoute("/employer/candidates")({ component: EmployerCandidates });

function EmployerCandidates() {
  return (
    <>
      <DashTitle
        title="المرشحون المحالون"
        description="المرشحون الذين أحالهم فريق جسر إلى جهتكم تحديدًا، بعد موافقتهم على الفرصة."
      />
      <Panel title="المرشحون" aside="0">
        <EmptyState
          title="لم يُحل مرشحون بعد"
          text="لا تعرض هذه الصفحة سوى المحالين إلى جهتكم. لا يمكن تصفح بقية المرشحين أو البحث فيهم."
        />
      </Panel>
      <Panel title="ملاحظات المقابلة">
        <InterviewFeedbackForm />
      </Panel>
    </>
  );
}
