import type { ReactNode } from "react";

import { container, PageIntro, PageShell } from "./PageShell";

export type LegalSection = { title: string; body: ReactNode };

/** Long-form policy page: numbered sections with a sticky index on wide screens. */
export function LegalPage({
  title,
  summary,
  sections,
}: {
  title: string;
  summary: string;
  sections: LegalSection[];
}) {
  return (
    <PageShell>
      <PageIntro eyebrow="قانوني" title={title} intro={summary} />
      <div className={`${container} grid gap-10 pb-20 lg:grid-cols-12 lg:pb-28`}>
        <nav aria-label="محتويات الصفحة" className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-28 space-y-3 border-t border-navy/20 pt-5 text-sm">
            {sections.map((section, index) => (
              <li key={section.title} className="flex gap-3">
                <span dir="ltr" className="font-latin text-base text-teal-strong">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <a href={`#s${index + 1}`} className="link-underline pb-0.5 text-foreground/80">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="lg:col-span-8 lg:col-start-5">
          <p className="border-s-2 border-teal bg-teal-soft px-4 py-3 text-sm text-navy">
            هذه صياغة أولية توضّح مبادئ جسر، وستُستكمل بالنص القانوني النهائي قبل إطلاق الخدمات
            الإلكترونية.
          </p>
          {sections.map((section, index) => (
            <section
              key={section.title}
              id={`s${index + 1}`}
              className="mt-10 border-t border-navy/15 pt-8"
            >
              <h2 className="flex items-baseline gap-4 text-2xl font-medium text-navy">
                <span dir="ltr" className="font-latin text-2xl text-teal-strong lg:hidden">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-[1.05rem] leading-[1.95] text-foreground/90">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
