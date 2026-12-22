import { createFileRoute } from "@tanstack/react-router";

import { StaffRequestForm } from "@/components/form/StaffRequestForm";
import { FormPage } from "@/components/site/FormPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/request-staff")({
  head: () =>
    pageHead(
      "طلب كوادر بشرية | جسر JISR",
      "أرسل احتياجات جهتك من الكوادر البشرية إلى جسر ليراجعها فريقنا ويرشّح لك المناسبين.",
    ),
  component: RequestStaffPage,
});

function RequestStaffPage() {
  return (
    <FormPage
      eyebrow="للشركات"
      title="اطلب كوادر بشرية"
      intro="صف احتياج جهتك في ثلاث خطوات. اكتب ما ينطبق على طلبك فقط، واترك ما لا ينطبق فارغًا."
      asideTitle="كيف نتعامل مع طلبك"
      points={[
        "يراجع فريق جسر المتطلبات ويتواصل معك لتوضيح ما يلزم.",
        "نبحث عن المناسبين ونستأذنهم قبل إحالتهم إليك.",
        "تصلك فقط ملفات المرشحين المحالين إلى جهتك.",
        "قاعدة بيانات المرشحين غير متاحة للتصفح.",
      ]}
    >
      <StaffRequestForm />
    </FormPage>
  );
}
