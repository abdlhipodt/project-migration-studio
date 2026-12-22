import { createFileRoute, Link } from "@tanstack/react-router";

import { DashTitle, DataRow, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/components/auth/AuthProvider";
import { useCandidateProfile } from "@/components/dashboard/useSeekerData";
import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";
import { formatDate, profileCompletion } from "@/lib/seeker-data";
import { PHONE_DISPLAY } from "@/lib/site-content";

export const Route = createFileRoute("/seeker/profile")({ component: SeekerProfile });

const LOAD_ERROR = "تعذر تحميل الملف المهني. حاول مرة أخرى.";

function text(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function Rows({ rows }: { rows: [label: string, value: string | undefined][] }) {
  return (
    <dl>
      {rows.map(([label, value]) => (
        <DataRow key={label} label={label} {...(value ? { value } : {})} />
      ))}
    </dl>
  );
}

function ProfileDetails() {
  const { user, profile: account } = useAuth();
  const { data: profile, isPending, error, refetch } = useCandidateProfile();

  if (isPending) {
    return (
      <Panel title="اكتمال الملف">
        <EmptyState title="جارٍ تحميل ملفك" text="لحظات ونعرض بيانات ملفك المهني." />
      </Panel>
    );
  }
  if (error) {
    return (
      <Panel title="اكتمال الملف">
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
  }
  if (!profile) {
    return (
      <Panel title="اكتمال الملف" aside="لا يوجد ملف بعد">
        <EmptyState
          title="لم يُنشأ ملف مهني"
          text="لا يوجد ملف مهني مرتبط بحسابك حتى الآن."
          action={
            <Link to="/register" className={cta("primary", "md")}>
              سجّل كباحث عن عمل
            </Link>
          }
        />
      </Panel>
    );
  }

  const { filled, total, percent } = profileCompletion(profile);
  const skills = (profile.skills ?? []).map((skill) => skill.trim()).filter(Boolean);

  return (
    <>
      <Panel title="اكتمال الملف" aside={<span dir="ltr">{percent}%</span>}>
        <div
          role="progressbar"
          aria-label="نسبة اكتمال الملف"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-1 bg-navy/10"
        >
          <span className="block h-full bg-teal" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          استُوفي {filled} من {total} من حقول الملف. آخر تحديث: {formatDate(profile.updated_at)}.
        </p>
        <Link to="/seeker/profile/edit" className={`mt-5 ${cta("primary", "md")}`}>
          تعديل الملف المهني
        </Link>
      </Panel>

      <Panel title="البيانات الشخصية">
        <Rows
          rows={[
            ["الاسم الكامل", text(account?.full_name)],
            ["رقم الهاتف", text(account?.phone)],
            ["البريد الإلكتروني", text(user?.email)],
            ["تاريخ الميلاد", profile.birth_date ? formatDate(profile.birth_date) : undefined],
            ["المحافظة", text(profile.governorate)],
            ["المدينة أو المديرية", text(profile.city)],
          ]}
        />
      </Panel>
      <Panel title="التعليم">
        <Rows
          rows={[
            ["المستوى التعليمي", text(profile.education)],
            ["التخصص", text(profile.specialization)],
          ]}
        />
      </Panel>
      <Panel title="الخبرة وتفضيلات العمل">
        <Rows
          rows={[
            ["الخبرة", text(profile.experience)],
            ["المجال المهني المطلوب", text(profile.desired_field)],
            ["مكان العمل المطلوب", text(profile.desired_location)],
            ["نبذة مهنية", text(profile.bio)],
          ]}
        />
      </Panel>
      <Panel title="المهارات" aside={String(skills.length)}>
        <Rows rows={[["المهارات", skills.length ? skills.join("، ") : undefined]]} />
      </Panel>
    </>
  );
}

function SeekerProfile() {
  return (
    <>
      <DashTitle title="الملف المهني" description="ملفك خاص، ولا يطّلع عليه سوى فريق جسر." />

      <ProfileDetails />

      <Panel title="المستندات المرفوعة" aside="غير مفعّلة بعد">
        <EmptyState
          title="رفع المستندات غير مفعّل بعد"
          text="ستظهر هنا السيرة الذاتية والشهادات والصورة الشخصية عند تفعيل الرفع. المستندات خاصة ولا تُتاح بروابط عامة."
        />
      </Panel>

      <Panel title="الخصوصية">
        <ul className="space-y-2 text-[0.95rem] text-foreground/90">
          <li>ملفك لا يظهر في أي بحث عام ولا يتصفحه أصحاب الأعمال.</li>
          <li>لا يُحال ملفك إلى صاحب عمل إلا بعد موافقتك على الفرصة.</li>
          <li>
            التفاصيل في{" "}
            <Link to="/privacy" className="link-underline pb-0.5 font-medium text-blue">
              سياسة الخصوصية
            </Link>
            .
          </li>
        </ul>
      </Panel>

      <Panel title="طلب حذف الحساب">
        <p className="max-w-2xl text-[0.95rem] text-muted-foreground">
          يحق لك طلب حذف حسابك وكل بياناتك ومستنداتك. سيتوفر الطلب من هنا عند تفعيل الحسابات، وإلى
          ذلك الحين يمكنك طلبه عبر الهاتف أو واتساب: <span dir="ltr">{PHONE_DISPLAY}</span>.
        </p>
        <button
          type="button"
          disabled
          className="mt-5 inline-flex h-10 items-center rounded-sm border border-destructive/40 px-4 text-sm font-medium text-destructive opacity-60"
        >
          طلب حذف الحساب
        </button>
      </Panel>
    </>
  );
}
