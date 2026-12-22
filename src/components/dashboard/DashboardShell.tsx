import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "@/components/site/Logo";
import { cn } from "@/lib/utils";

/** Class for links inside the dashboard navigation; pair with Link's activeProps. */
export const dashLink =
  "block whitespace-nowrap border-b-2 border-transparent px-1 py-3 text-sm text-foreground/75 transition-colors hover:text-navy lg:border-b-0 lg:border-s-2 lg:px-4 lg:py-2.5";
export const dashLinkActive = { className: "!border-teal font-semibold !text-navy" };

/** Frame shared by the job seeker, employer and admin areas. */
export function DashboardShell({
  area,
  nav,
  children,
  liveAccount = false,
  onSignOut,
  signingOut = false,
}: {
  area: string;
  nav: ReactNode;
  children: ReactNode;
  liveAccount?: boolean;
  onSignOut?: () => void;
  signingOut?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy text-primary-foreground">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/" aria-label="جسر — الرئيسية" className="shrink-0">
              <Logo light />
            </Link>
            <span
              className="hidden h-5 w-px bg-primary-foreground/25 sm:block"
              aria-hidden="true"
            />
            <span className="hidden truncate text-sm text-primary-foreground/75 sm:block">
              {area}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                disabled={signingOut}
                className="link-underline pb-0.5 text-sm text-primary-foreground/85"
              >
                {signingOut ? "جارٍ الخروج..." : "تسجيل الخروج"}
              </button>
            ) : null}
            <Link
              to="/"
              className="link-underline shrink-0 pb-0.5 text-sm text-primary-foreground/85"
            >
              العودة إلى الموقع
            </Link>
          </div>
        </div>
      </header>

      <p role="note" className="bg-teal-soft text-navy">
        <span className="mx-auto block max-w-7xl px-5 py-2.5 text-sm sm:px-8">
          {liveAccount
            ? "تم تفعيل الدخول. لا تُعرض هنا إلا البيانات المرتبطة بحسابك."
            : "معاينة للواجهة: لم تُفعَّل الحسابات بعد، ولا تُعرض هنا أي بيانات حقيقية."}
        </span>
      </p>

      <div className="mx-auto grid w-full max-w-7xl flex-1 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:px-8">
        <nav
          aria-label={area}
          className="overflow-x-auto border-b border-navy/15 px-5 sm:px-8 lg:overflow-visible lg:border-b-0 lg:px-0 lg:py-10"
        >
          <p className="hidden pb-4 text-xs font-medium text-muted-foreground lg:block">{area}</p>
          <div className="flex gap-5 lg:sticky lg:top-8 lg:flex-col lg:gap-0 lg:border-s lg:border-navy/15">
            {nav}
          </div>
        </nav>
        <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-0 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

export function DashTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl leading-[1.4] font-light text-navy sm:text-4xl">{title}</h1>
      {description ? <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p> : null}
    </div>
  );
}

/** A titled block of a dashboard page, separated by a rule instead of a card. */
export function Panel({
  title,
  aside,
  children,
  className,
  id,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      {...(id ? { id } : {})}
      className={cn("border-t border-navy/20 pt-5 pb-10", className)}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-lg font-semibold text-navy">{title}</h2>
        {aside ? <div className="text-sm text-muted-foreground">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** Shown where real records will appear once accounts and data exist. */
export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-card px-5 py-8 sm:px-8">
      <svg viewBox="0 0 64 12" className="h-3 w-16 text-navy/40" aria-hidden="true">
        <circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 6H50" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 5" />
        <rect
          x="52"
          y="2"
          width="8"
          height="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <p className="mt-4 font-medium text-navy">{title}</p>
      <p className="mt-1 max-w-xl text-sm text-muted-foreground">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** A label with a value that is not available yet. */
export function DataRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-navy/10 py-3 text-[0.95rem]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={value ? "text-navy" : "text-muted-foreground/70"}>{value ?? "لم يُضف بعد"}</dd>
    </div>
  );
}
