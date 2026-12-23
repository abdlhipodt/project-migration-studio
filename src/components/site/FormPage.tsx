import type { ReactNode } from "react";

import { DRAFT_NOTICE } from "@/lib/site-content";

import { container, Notice, PageIntro, PageShell } from "./PageShell";

/** Public page built around one form, with a short list of assurances beside it. */
export function FormPage({
  eyebrow,
  title,
  intro,
  asideTitle,
  points,
  notice = DRAFT_NOTICE,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  asideTitle: string;
  points: readonly string[];
  /** Replaces the draft-only notice on a form that really sends. */
  notice?: string;
  children: ReactNode;
}) {
  return (
    <PageShell>
      <PageIntro eyebrow={eyebrow} title={title} intro={intro} />
      <div className={`${container} grid gap-12 pb-20 lg:grid-cols-12 lg:pb-28`}>
        <div className="lg:col-span-7">
          <Notice className="mb-10">{notice}</Notice>
          {children}
        </div>
        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="border-t-2 border-navy pt-5 lg:sticky lg:top-28">
            <h2 className="text-lg font-semibold text-navy">{asideTitle}</h2>
            <ol className="mt-4">
              {points.map((point, index) => (
                <li key={point} className="flex gap-4 border-b border-navy/15 py-4">
                  <span dir="ltr" className="font-latin text-xl leading-7 text-teal-strong">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[0.95rem] text-foreground/90">{point}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
