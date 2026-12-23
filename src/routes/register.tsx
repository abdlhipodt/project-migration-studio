import { createFileRoute } from "@tanstack/react-router";

import { SeekerRegistrationForm } from "@/components/form/SeekerRegistrationForm";
import { FormPage } from "@/components/site/FormPage";
import { pageHead } from "@/lib/seo";
import { SENDING_DRAFT_NOTICE } from "@/lib/site-content";

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead(
      "التسجيل كباحث عن عمل | جسر JISR",
      "أنشئ ملفك المهني الخاص في جسر وسجّل مجانًا ليرشّحك فريقنا للفرص التي تناسب مهاراتك.",
    ),
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <FormPage
      eyebrow="للباحثين عن عمل"
      title="سجّل كباحث عن عمل"
      intro="خمس خطوات قصيرة تُنشئ ملفك المهني الخاص، ليتمكن فريق جسر من ترشيحك للفرص التي تناسب مهاراتك وخبراتك."
      notice={SENDING_DRAFT_NOTICE}
      asideTitle="قبل أن تبدأ"
      points={[
        "التسجيل مجاني تمامًا للباحثين عن عمل.",
        "ملفك خاص: لا يظهر في أي بحث عام ولا يتصفحه أصحاب الأعمال.",
        "لا نحيل بياناتك إلى صاحب عمل إلا بعد أخذ موافقتك.",
        "التسجيل لا يضمن الحصول على وظيفة.",
      ]}
    >
      <SeekerRegistrationForm />
    </FormPage>
  );
}
