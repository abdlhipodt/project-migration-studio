import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { cta, textLink } from "@/components/site/cta";
import { container, PageIntro, PageShell } from "@/components/site/PageShell";
import { pageHead } from "@/lib/seo";
import { PHONE_DISPLAY, TEL_HREF, WHATSAPP_HREF } from "@/lib/site-content";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "تواصل معنا | جسر JISR",
      "تواصل مع فريق جسر عبر الهاتف أو واتساب للاستفسار أو طلب الخدمة.",
    ),
  component: ContactPage,
});

const topics = [
  {
    title: "للباحثين عن عمل",
    text: "استفسارات التسجيل والملف المهني. التسجيل مجاني ولا يضمن الحصول على وظيفة.",
    to: "/register",
    action: "سجّل كباحث عن عمل",
  },
  {
    title: "للشركات وجهات العمل",
    text: "طلبات الكوادر البشرية ومتابعتها. تصلكم فقط ملفات المرشحين المحالين إلى جهتكم.",
    to: "/request-staff",
    action: "اطلب كوادر بشرية",
  },
] as const;

function ContactPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="تواصل معنا"
        title="نسعد بتواصلك"
        intro="للاستفسار أو طلب الخدمة، تواصل مع فريق جسر عبر الهاتف أو واتساب."
      />
      <div className={`${container} grid gap-14 pb-20 lg:grid-cols-12 lg:pb-28`}>
        <div className="lg:col-span-7">
          <p className="text-sm font-medium text-foreground/70">الهاتف وواتساب</p>
          <a
            href={TEL_HREF}
            dir="ltr"
            className="mt-3 block text-end font-latin text-[2.6rem] leading-tight text-navy transition-colors hover:text-blue sm:text-7xl"
          >
            {PHONE_DISPLAY}
          </a>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className={cta("primary")}
            >
              راسلنا عبر واتساب
              <ArrowLeft />
            </a>
            <a href={TEL_HREF} className={cta("outline")}>
              اتصل بنا
            </a>
          </div>
          <dl className="mt-12 border-t border-navy/20">
            {[
              ["البريد الإلكتروني", "سيُضاف قريبًا"],
              ["عنوان المكتب", "سيُضاف قريبًا"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-navy/10 py-4"
              >
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-muted-foreground/80">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-10 lg:col-span-4 lg:col-start-9">
          {topics.map((topic) => (
            <section key={topic.title} className="border-t-2 border-navy pt-5">
              <h2 className="text-lg font-semibold text-navy">{topic.title}</h2>
              <p className="mt-2 text-[0.95rem] text-muted-foreground">{topic.text}</p>
              <Link to={topic.to} className={`mt-4 ${textLink} text-navy`}>
                {topic.action}
                <ArrowLeft />
              </Link>
            </section>
          ))}
          <p className="text-sm text-muted-foreground">
            بيانات المرشحين خاصة، ولا تُشارك مع أي صاحب عمل إلا بإذن صاحبها. التفاصيل في{" "}
            <Link to="/privacy" className="link-underline pb-0.5 font-medium text-blue">
              سياسة الخصوصية
            </Link>
            .
          </p>
        </div>
      </div>
    </PageShell>
  );
}
