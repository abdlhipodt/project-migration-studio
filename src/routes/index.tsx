import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { cta, textLink } from "@/components/site/cta";
import { HeroVisual } from "@/components/site/HeroVisual";
import { container, PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { PHONE_DISPLAY, TEL_HREF, WHATSAPP_HREF } from "@/lib/site-content";

const title = "جسر | JISR — نربط الكفاءات بالفرص";
const description =
  "جسر منصة متخصصة في ربط الكفاءات المهنية بفرص العمل، ومساعدة الشركات على الوصول إلى الأشخاص المناسبين لاحتياجاتها.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const pad = "py-16 sm:py-24 lg:py-32";
const numeral = "font-latin leading-none text-teal-strong";

const facts = ["التسجيل مجاني للباحثين عن عمل", "ملفات المرشحين خاصة", "الترشيح بإذن المرشح"];

const principles = [
  {
    title: "الملاءمة أولًا",
    text: "نهتم بأن يلتقي الشخص المناسب بالفرصة المناسبة، لا بمجرد ملء الشواغر.",
  },
  {
    title: "وسيط لا سوق",
    text: "نراجع كل طلب ونرشّح له بأنفسنا؛ لا توجد قوائم مرشحين مفتوحة للتصفح.",
  },
  {
    title: "الإذن قبل الإحالة",
    text: "نتواصل مع المرشح ونأخذ موافقته قبل إحالة ملفه إلى أي صاحب عمل.",
  },
];

const services = [
  {
    title: "استقطاب الكفاءات",
    text: "البحث عن الكفاءات المهنية والوصول إليها وفق متطلبات كل وظيفة.",
  },
  {
    title: "ترشيح المرشحين المناسبين",
    text: "مراجعة الملفات المهنية وترشيح من تتوافق مؤهلاتهم مع احتياج جهة العمل.",
  },
  {
    title: "دعم الشركات في احتياجات التوظيف",
    text: "مساندة أصحاب الأعمال في تحديد احتياجاتهم من الكوادر وتلبيتها.",
  },
  {
    title: "المساعدة في إعداد السيرة الذاتية",
    text: "مساعدة الباحثين عن عمل في تقديم خبراتهم ومهاراتهم بصورة مهنية واضحة.",
  },
  {
    title: "التدريب والتطوير المهني",
    text: "دعم تطوير المهارات المهنية بما يعزّز فرص الباحثين عن عمل.",
  },
];

const seekerSteps = [
  { title: "سجّل مجانًا", text: "أنشئ ملفك المهني الخاص ببياناتك ومؤهلاتك وخبراتك." },
  { title: "نراجع ملفك", text: "يطّلع فريق جسر على ملفك، وقد يطلب معلومات إضافية." },
  { title: "نستأذنك", text: "عند وجود فرصة مناسبة نتواصل معك ونأخذ موافقتك أولًا." },
  { title: "نحيلك ونتابع", text: "نحيل ملفك إلى صاحب العمل ونبلغك بالخطوات التالية." },
];

const employerSteps = [
  { title: "أرسل طلبك", text: "حدّد الوظائف المطلوبة ومتطلباتها وعدد الكوادر." },
  { title: "نراجع المتطلبات", text: "نتواصل معك لتوضيح المؤهلات وطبيعة العمل." },
  { title: "نبحث ونستأذن", text: "نحدّد المناسبين ونأخذ موافقتهم على الفرصة." },
  { title: "نحيل إليك المناسبين", text: "تصلك ملفات المرشحين المحالين إلى جهتك فقط." },
];

const seekerPoints = [
  "التسجيل مجاني للباحثين عن عمل",
  "ملف مهني خاص لا يظهر في أي بحث عام",
  "لا إحالة إلى صاحب عمل دون موافقتك",
  "مساعدة في إعداد السيرة الذاتية",
];

const employerPoints = [
  "نموذج مرن: اكتب ما ينطبق على طلبك فقط",
  "مراجعة بشرية لكل طلب من فريق جسر",
  "مرشحون وافقوا مسبقًا على الفرصة",
  "متابعة حتى نتيجة المقابلات",
];

const values = [
  { title: "الخصوصية", text: "ملفات المرشحين ومستنداتهم خاصة، ولا تُشارك إلا بإذنهم." },
  { title: "المصداقية", text: "لا نعد بما لا نملكه: التسجيل لا يضمن وظيفة." },
  { title: "الكفاءة", text: "الترشيح على أساس المؤهلات وملاءمتها للاحتياج." },
  { title: "الشفافية", text: "خطوات معلنة للطرفين، وحالة واضحة لكل ملف وطلب." },
  { title: "سهولة الوصول", text: "تسجيل مجاني بخطوات قصيرة تعمل جيدًا على الهاتف." },
];

const faqs = [
  {
    q: "هل التسجيل مجاني؟",
    a: "نعم. تسجيل الباحثين عن عمل وإنشاء الملف المهني مجاني.",
  },
  {
    q: "هل يضمن التسجيل الحصول على وظيفة؟",
    a: "لا. التسجيل يتيح لفريق جسر ترشيحك عند توفر فرصة تناسب مؤهلاتك، وقرار التوظيف يعود لصاحب العمل.",
  },
  {
    q: "من يستطيع رؤية ملفي؟",
    a: "فريق جسر المخوّل فقط. ملفك لا يظهر في أي بحث عام، ولا يُحال إلى صاحب عمل إلا بعد موافقتك.",
  },
  {
    q: "هل تستطيع الشركات تصفح ملفات المرشحين؟",
    a: "لا. ترسل الشركة طلبها، ويراجعه فريق جسر، ثم تصلها ملفات المرشحين المحالين إليها فقط.",
  },
  {
    q: "كيف تطلب شركتي كوادر بشرية؟",
    a: "عبر نموذج طلب الكوادر البشرية: تصف الوظيفة ومتطلباتها، ثم يتواصل معك فريق جسر.",
  },
  {
    q: "كيف أتواصل مع جسر؟",
    a: "عبر الهاتف أو واتساب على الرقم المذكور في قسم التواصل.",
  },
];

/** A vertical track of stations; seekers use round stations, employers square ones. */
function Track({
  heading,
  steps,
  square = false,
}: {
  heading: string;
  steps: Array<{ title: string; text: string }>;
  square?: boolean;
}) {
  return (
    <div>
      <h3 className="text-xl font-medium text-teal">{heading}</h3>
      <ol className="mt-8">
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex gap-5 pb-9 last:pb-0">
            {index < steps.length - 1 ? (
              <span
                className="absolute start-[5px] top-5 bottom-0 w-px bg-primary-foreground/25"
                aria-hidden="true"
              />
            ) : null}
            <span
              className={`relative mt-2.5 size-[11px] shrink-0 border border-teal bg-navy ${square ? "" : "rounded-full"}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="flex items-baseline gap-3 text-lg font-medium text-primary-foreground">
                <span dir="ltr" className="font-latin text-base text-primary-foreground/50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {step.title}
              </p>
              <p className="mt-1 text-primary-foreground/70">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RuledList({ items }: { items: string[] }) {
  return (
    <ul className="border-t border-navy/25">
      {items.map((item, index) => (
        <li key={item} className="flex items-baseline gap-5 border-b border-navy/15 py-4 text-lg">
          <span dir="ltr" className={`${numeral} text-xl`}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-navy">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Index() {
  return (
    <PageShell>
      {/* Hero */}
      <section id="top" className="overflow-hidden">
        <div className={`${container} pt-10 sm:pt-16 lg:pt-20`}>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-8">
              <p className="flex items-center gap-3 text-sm font-medium text-foreground/70">
                <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
                توظيف وموارد بشرية
              </p>
              <h1 className="mt-6 text-[3.1rem] leading-[1.3] font-light text-navy sm:text-7xl sm:leading-[1.3] lg:text-[6.25rem] lg:leading-[1.25]">
                نربط الكفاءات <span className="font-medium text-blue">بالفرص</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-5">
              <p className="text-lg text-muted-foreground">{description}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link to="/register" className={cta("primary")}>
                  سجّل كباحث عن عمل
                  <ArrowLeft />
                </Link>
                <Link to="/request-staff" className={cta("outline")}>
                  اطلب كوادر بشرية
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 lg:mt-16">
            <HeroVisual />
          </div>

          <ul className="mt-10 grid border-t border-navy/20 sm:grid-cols-3">
            {facts.map((fact, index) => (
              <li
                key={fact}
                className="flex items-baseline gap-4 border-b border-navy/15 py-4 sm:border-b-0 sm:py-6 sm:not-first:border-s sm:not-first:ps-6"
              >
                <span dir="ltr" className={`${numeral} text-xl`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-navy">{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* About */}
      <section id="about" className={`border-t border-navy/10 ${pad}`}>
        <div className={`${container} grid gap-12 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-5">
            <SectionHeading
              index="01"
              eyebrow="عن جسر"
              title="جسر مهني بين الباحثين عن عمل وأصحاب الأعمال"
            />
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-14">
            <Reveal>
              <p className="text-xl leading-[1.9] text-foreground sm:text-2xl sm:leading-[1.9]">
                جسر منصة توظيف وموارد بشرية. يسجّل الباحثون عن عمل ملفاتهم المهنية مجانًا، وترسل
                جهات العمل احتياجاتها، ويتولى فريق جسر المراجعة والترشيح بين الطرفين.
              </p>
            </Reveal>
            <ul className="mt-10 border-t border-navy/25">
              {principles.map((item, index) => (
                <li key={item.title} className="border-b border-navy/15">
                  <Reveal
                    delay={index * 80}
                    className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
                  >
                    <h3 className="text-lg font-semibold text-navy">{item.title}</h3>
                    <p className="text-muted-foreground">{item.text}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className={`bg-card ${pad}`}>
        <div className={container}>
          <Reveal>
            <SectionHeading
              index="02"
              eyebrow="خدماتنا"
              title="خدمات توظيف تخدم الطرفين"
              description="خمس خدمات للباحثين عن عمل ولجهات العمل ضمن مسار واحد."
            />
          </Reveal>
          <ol className="mt-12 border-t border-navy/25 lg:mt-16">
            {services.map((service, index) => (
              <li
                key={service.title}
                className="group border-b border-navy/15 transition-colors duration-300 hover:bg-background"
              >
                <Reveal
                  delay={index * 60}
                  className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-y-2 py-6 lg:grid-cols-12 lg:gap-x-8 lg:py-8"
                >
                  <span
                    dir="ltr"
                    className={`${numeral} text-3xl transition-colors duration-300 group-hover:text-blue lg:col-span-1 lg:text-4xl`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-xl leading-[1.6] font-medium text-navy lg:col-span-5 lg:text-[1.65rem]">
                    {service.title}
                  </h3>
                  <p className="col-start-2 text-muted-foreground lg:col-span-5 lg:col-start-8">
                    {service.text}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-muted-foreground">
            لديك احتياج مختلف؟
            <Link to="/" hash="contact" className={`${textLink} text-navy`}>
              تواصل معنا
              <ArrowLeft />
            </Link>
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className={`bg-navy bg-jisr-dots ${pad}`}>
        <div className={container}>
          <Reveal>
            <SectionHeading
              onDark
              index="03"
              eyebrow="كيف نعمل"
              title="مساران يلتقيان عند جسر"
              description="خطوات واضحة لكل طرف، تلتقي عند مراجعة فريق جسر وترشيحه."
            />
          </Reveal>
          <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-24">
            <Reveal>
              <Track heading="للباحثين عن عمل" steps={seekerSteps} />
            </Reveal>
            <Reveal delay={120}>
              <Track heading="للشركات" steps={employerSteps} square />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Job seekers */}
      <section id="seekers" className={pad}>
        <div className={`${container} grid gap-12 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-6">
            <SectionHeading
              index="04"
              eyebrow="للباحثين عن عمل"
              title="أنشئ ملفك المهني وسجّل مجانًا"
              description="عرّفنا بمؤهلاتك وخبراتك ليتمكن فريق جسر من ترشيحك للفرص التي تناسبك."
            />
            <Link to="/register" className={`mt-9 ${cta("primary")}`}>
              سجّل كباحث عن عمل
              <ArrowLeft />
            </Link>
            <p className="mt-5 text-sm text-muted-foreground">التسجيل لا يضمن الحصول على وظيفة.</p>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-5 lg:col-start-8 lg:pt-14">
            <RuledList items={seekerPoints} />
          </Reveal>
        </div>
      </section>

      {/* Employers */}
      <section id="employers" className={`bg-secondary ${pad}`}>
        <div className={`${container} grid gap-12 lg:grid-cols-12`}>
          <Reveal className="lg:order-2 lg:col-span-6 lg:col-start-7">
            <SectionHeading
              index="05"
              eyebrow="للشركات"
              title="أرسل احتياجاتك من الكوادر البشرية"
              description="أخبرنا بالوظائف التي تحتاجها ومتطلباتها، وسنعمل على ترشيح المناسبين لجهتك."
            />
            <Link to="/request-staff" className={`mt-9 ${cta("primary")}`}>
              اطلب كوادر بشرية
              <ArrowLeft />
            </Link>
          </Reveal>
          <Reveal delay={120} className="lg:order-1 lg:col-span-5 lg:pt-14">
            <RuledList items={employerPoints} />
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section id="values" className={pad}>
        <div className={container}>
          <Reveal>
            <SectionHeading index="06" eyebrow="قيمنا المهنية" title="ما نلتزم به في كل ترشيح" />
          </Reveal>
          <ul className="mt-12 grid border-t border-navy/25 sm:grid-cols-2 lg:mt-16 lg:grid-cols-5">
            {values.map((value, index) => (
              <li
                key={value.title}
                className="border-b border-navy/15 lg:border-b-0 lg:px-6 lg:not-first:border-s lg:first:ps-0"
              >
                <Reveal
                  delay={index * 70}
                  className="flex gap-5 py-6 lg:block lg:pt-8 lg:pb-2"
                >
                  <span dir="ltr" className={`${numeral} block text-3xl lg:text-5xl`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="lg:mt-8">
                    <h3 className="text-xl font-medium text-navy">{value.title}</h3>
                    <p className="mt-2 text-[0.95rem] text-muted-foreground">{value.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={`bg-card ${pad}`}>
        <div className={`${container} grid gap-12 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-4">
            <SectionHeading index="07" eyebrow="الأسئلة الشائعة" title="إجابات مختصرة" />
          </Reveal>
          <div className="border-t border-navy/25 lg:col-span-7 lg:col-start-6">
            {faqs.map((faq) => (
              <details key={faq.q} className="group border-b border-navy/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium text-navy transition-colors hover:text-blue [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span
                    className="relative size-4 shrink-0 transition-transform duration-300 group-open:rotate-45"
                    aria-hidden="true"
                  >
                    <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                    <span className="absolute inset-y-0 start-1/2 w-px bg-current" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className={pad}>
        <div className={`${container} grid gap-12 lg:grid-cols-12 lg:items-end`}>
          <Reveal className="lg:col-span-5">
            <SectionHeading
              index="08"
              eyebrow="تواصل معنا"
              title="نسعد بتواصلك"
              description="للاستفسار أو طلب الخدمة، تواصل معنا عبر واتساب أو الهاتف."
            />
          </Reveal>
          <Reveal delay={120} className="lg:col-span-7">
            <a
              href={TEL_HREF}
              dir="ltr"
              className="block text-end font-latin text-[2.6rem] leading-tight text-navy transition-colors hover:text-blue sm:text-7xl lg:text-[5.25rem]"
            >
              {PHONE_DISPLAY}
            </a>
            <div className="mt-8 flex flex-col gap-3 border-t border-navy/20 pt-8 sm:flex-row sm:items-center">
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
              <Link to="/contact" className={`${textLink} text-navy sm:ms-auto`}>
                صفحة التواصل
                <ArrowLeft />
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              البريد الإلكتروني والعنوان سيُضافان قريبًا.
            </p>
          </Reveal>
        </div>
      </section>
    </PageShell>
  );
}
