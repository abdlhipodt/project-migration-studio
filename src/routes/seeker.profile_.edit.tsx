import { createFileRoute, Link } from "@tanstack/react-router";

import { useAuth } from "@/components/auth/AuthProvider";
import { DashTitle, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { useCandidateProfile } from "@/components/dashboard/useSeekerData";
import { SeekerProfileEditForm } from "@/components/form/SeekerProfileEditForm";
import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/seeker/profile_/edit")({
  head: () =>
    pageHead("تعديل الملف المهني | جسر JISR", "تعديل بيانات الملف المهني للباحث عن عمل.", {
      noindex: true,
    }),
  component: EditProfile,
});

const LOAD_ERROR = "تعذر تحميل الملف المهني. حاول مرة أخرى.";

function EditProfile() {
  const { user } = useAuth();
  const { data: profile, isPending, error, refetch } = useCandidateProfile();

  let content;
  if (isPending) {
    content = (
      <Panel title="الملف المهني">
        <EmptyState title="جارٍ تحميل ملفك" text="لحظات ونعرض بياناتك المحفوظة للتعديل." />
      </Panel>
    );
  } else if (error) {
    content = (
      <Panel title="الملف المهني">
        <Notice>{authErrorMessage(error, LOAD_ERROR)}</Notice>
        <button
          type="button"
          onClick={() => void refetch()}
          className={`mt-5 ${cta("outline", "md")}`}
        >
          إعادة المحاولة
        </button>
      </Panel>
    );
  } else if (!profile || !user) {
    content = (
      <Panel title="الملف المهني">
        <EmptyState
          title="لا يوجد ملف مهني لتعديله"
          text="لا يوجد ملف مهني مرتبط بحسابك حتى الآن."
          action={
            <Link to="/seeker/profile" className={cta("outline", "md")}>
              العودة إلى الملف المهني
            </Link>
          }
        />
      </Panel>
    );
  } else {
    content = <SeekerProfileEditForm key={profile.user_id} userId={user.id} profile={profile} />;
  }

  return (
    <>
      <DashTitle
        title="تعديل الملف المهني"
        description="عدّل بياناتك ثم احفظ. الاسم ورقم الهاتف والبريد الإلكتروني من بيانات الحساب ولا تُعدَّل من هنا."
      />
      {content}
    </>
  );
}
