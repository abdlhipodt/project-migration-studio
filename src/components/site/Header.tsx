import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { NAV_ITEMS } from "@/lib/site-content";

import { cta } from "./cta";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const { status } = useAuth();
  const accountLabel = status === "signed_in" ? "حسابي" : "تسجيل الدخول";
  const close = () => setOpen(false);

  // Keep the page behind the full-height menu from scrolling.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-5 max-[340px]:px-3 lg:gap-6 sm:px-8 lg:h-20">
        <Link to="/" hash="top" aria-label="جسر — الرئيسية" onClick={close}>
          <Logo />
        </Link>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.hash}
              to="/"
              hash={item.hash}
              className="link-underline pb-1 text-sm text-foreground/80 transition-colors hover:text-navy"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/login"
            onClick={close}
            data-testid="header-login"
            className={`max-lg:px-3 max-[340px]:px-2 max-[340px]:text-[0.8rem] ${cta("outline", "md")}`}
          >
            {accountLabel}
          </Link>
          <Link to="/" hash="seekers" className={`max-xl:hidden ${cta("outline", "md")}`}>
            ابحث عن فرصة
          </Link>
          <Link to="/" hash="employers" className={`max-lg:hidden ${cta("primary", "md")}`}>
            اطلب كوادر
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            className="-me-2 inline-flex h-11 shrink-0 items-center gap-3 px-2 text-sm font-medium text-navy lg:hidden"
          >
            <span aria-hidden="true" className="max-[380px]:hidden">
              {open ? "إغلاق" : "القائمة"}
            </span>
            <span className="relative block h-3 w-6" aria-hidden="true">
              <span
                className={`absolute inset-x-0 top-0 h-px bg-navy transition-transform duration-300 ${open ? "translate-y-1.5 rotate-45" : ""}`}
              />
              <span
                className={`absolute inset-x-0 bottom-0 h-px bg-navy transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto bg-navy text-primary-foreground lg:hidden"
        >
          <nav aria-label="قائمة الجوال" className="flex flex-1 flex-col px-5 pt-4 pb-8 sm:px-8">
            <ul>
              {NAV_ITEMS.map((item, index) => (
                <li key={item.hash} className="border-b border-primary-foreground/15">
                  <Link
                    to="/"
                    hash={item.hash}
                    onClick={close}
                    className="flex items-baseline justify-between gap-4 py-3.5 font-display text-[1.35rem] font-light"
                  >
                    {item.label}
                    <span dir="ltr" className="font-latin text-base text-teal" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/login"
              onClick={close}
              className="mt-6 flex items-center justify-between border-b border-primary-foreground/15 pb-4 text-base text-primary-foreground/80"
            >
              {accountLabel}
              <span aria-hidden="true">←</span>
            </Link>
            <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
              <Link to="/" hash="seekers" onClick={close} className={cta("onDark", "lg")}>
                ابحث عن فرصة
              </Link>
              <Link to="/" hash="employers" onClick={close} className={cta("teal", "lg")}>
                اطلب كوادر
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
