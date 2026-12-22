import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { DashTitle, DataRow, EmptyState, Panel } from "@/components/dashboard/DashboardShell";
import { useCandidateProfile, useCandidateReferrals } from "@/components/dashboard/useSeekerData";
import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";
import { formatDate, profileCompletion, statusLabel } from "@/lib/seeker-data";

export const Route = createFileRoute("/seeker/")({ component: SeekerDashboard });

const LOAD_ERROR = "تعذر تحميل البيانات. حاول مرة أخرى.";

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`mt-5 ${cta("outline", "md")}`}>
      إعادة المحاولة
    </button>
  );
}

function ProfileStatus() {
  const { data: profile, isPending, error, refetch } = useCandidateProfile();

  if (isPending) {
    return (
      <Panel title="حالة الملف">
        <EmptyState title="جارٍ تحميل ملفك" text="لحظات ونعرض حالة ملفك المهني." />
      </Panel>
    );
  }
  if (error) {
    return (
      <Panel title="حالة الملف">
        <Notice>{authErrorMessage(error, LOAD_ERROR)}</Notice>
        <RetryButton onClick={() => void refetch()} />
      </Panel>
    );
  }
  if (!profile) {
    return (
      <Panel title="حالة الملف" aside="لا يوجد ملف بعد">
        <EmptyState
          title="لم يُنشأ ملف مهني"
          text="لا يوجد ملف مهني مرتبط بحسابك حتى الآن."
          action={
            <Link to="/register" className={cta("primary", "md")}>
              سجّل كباحث عن عمل
              <ArrowLeft />
            </Link>
          }
        />
      </Panel>
    );
  }

  const { filled, total, percent } = profileCompletion(profile);
  return (
    <Panel title="حالة الملف" aside={<span dir="ltr">{percent}%</span>}>
      <p className="font-medium text-navy">
        {filled === 0
          ? "ملفك المهني مُنشأ، لكن لم تُضف بياناته بعد"
          : filled === total
            ? "ملفك المهني مُنشأ وبياناته مكتملة"
            : "ملفك المهني مُنشأ وبياناته غير مكتملة"}
      </p>
      <div
        role="progressbar"
        aria-label="نسبة اكتمال الملف"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-4 h-1 bg-navy/10"
      >
        <span className="block h-full bg-teal" style={{ width: `${percent}%` }} />
      </div>
      <dl className="mt-4">
        <DataRow label="الحقول المستوفاة" value={`${filled} من ${total}`} />
        <DataRow label="آخر تحديث" value={formatDate(profile.updated_at)} />
      </dl>
      <Link to="/seeker/profile" className={`mt-5 ${cta("outline", "md")}`}>
        عرض الملف المهني
      </Link>
    </Panel>
  );
}

function Referrals() {
  const { data: referrals, isPending, error, refetch } = useCandidateReferrals();

  if (isPending) {
    return (
      <Panel title="حالة الترشيحات">
        <EmptyState title="جارٍ تحميل الترشيحات" text="لحظات ونعرض ترشيحاتك." />
      </Panel>
    );
  }
  if (error) {
    return (
      <Panel title="حالة الترشيحات">
        <Notice>{authErrorMessage(error, LOAD_ERROR)}</Notice>
        <RetryButton onClick={() => void refetch()} />
      </Panel>
    );
  }
  if (referrals.length === 0) {
    return (
      <Panel title="حالة الترشيحات" aside="0">
        <EmptyState
          title="لا توجد ترشيحات"
          text="عند وجود فرصة مناسبة يتواصل معك فريق جسر، وبعد موافقتك تظهر هنا حالة الإحالة إلى صاحب العمل."
        />
      </Panel>
    );
  }
  return (
    <Panel title="حالة الترشيحات" aside={String(referrals.length)}>
      <dl>
        {referrals.map((referral) => (
          <DataRow
            key={referral.id}
            label={formatDate(referral.created_at)}
            value={statusLabel(referral.status)}
          />
        ))}
      </dl>
    </Panel>
  );
}

function SeekerDashboard() {
  return (
    <>
      <DashTitle
        title="لوحة المتابعة"
        description="هنا تتابع حالة ملفك وما يستجد من ترشيحات ومقابلات ورسائل."
      />
      <ProfileStatus />
      <Referrals />
      <Panel title="الإشعارات" aside="غير مفعّلة بعد">
        <EmptyState
          title="الإشعارات غير مفعّلة بعد"
          text="ستظهر هنا تنبيهات تغيّر حالة ملفك وطلبات استكمال المعلومات عند تفعيلها."
        />
      </Panel>
      <Panel title="مستجدات المقابلات" aside="غير مفعّلة بعد">
        <EmptyState
          title="متابعة المقابلات غير مفعّلة بعد"
          text="ستظهر هنا مواعيد المقابلات ونتائجها عند تفعيلها."
        />
      </Panel>
      <Panel title="الرسائل والإعلانات" aside="غير مفعّلة بعد">
        <EmptyState
          title="الرسائل غير مفعّلة بعد"
          text="ستظهر هنا رسائل فريق جسر والإعلانات العامة عند تفعيلها."
        />
      </Panel>
    </>
  );
}
