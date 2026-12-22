import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Footer } from "./Footer";
import { Header } from "./Header";

export const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";

/** Public page frame: site header, main content, site footer. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

/** Opening block of an inner page: label, large light title, optional lead paragraph. */
export function PageIntro({
  eyebrow,
  title,
  intro,
  className,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  className?: string;
}) {
  return (
    <div className={cn(container, "pt-12 pb-10 sm:pt-16 lg:pt-24 lg:pb-14", className)}>
      <p className="flex items-center gap-3 text-sm font-medium text-foreground/70">
        <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1 className="mt-5 max-w-4xl text-[2.25rem] leading-[1.4] font-light text-navy sm:text-5xl sm:leading-[1.35] lg:text-6xl lg:leading-[1.3]">
        {title}
      </h1>
      {intro ? (
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground sm:text-xl sm:leading-[1.9]">
          {intro}
        </p>
      ) : null}
    </div>
  );
}

/** Honest banner for screens that are not connected to saved data yet. */
export function Notice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      role="note"
      className={cn(
        "border-s-2 border-teal bg-teal-soft px-4 py-3 text-sm leading-relaxed text-navy",
        className,
      )}
    >
      {children}
    </p>
  );
}
