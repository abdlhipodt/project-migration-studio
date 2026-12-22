import { Link } from "@tanstack/react-router";

import { NAV_ITEMS, PHONE_DISPLAY, TEL_HREF, WHATSAPP_HREF } from "@/lib/site-content";

import { Logo } from "./Logo";

export function Footer() {
  const linkClass =
    "link-underline pb-0.5 text-primary-foreground/75 transition-colors hover:text-primary-foreground";
  const headingClass = "font-sans text-xs font-medium text-teal";

  return (
    <footer className="overflow-hidden bg-navy text-primary-foreground">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 px-5 pt-16 pb-12 sm:px-8 lg:grid-cols-12 lg:pt-24">
        <div className="col-span-2 lg:col-span-6">
          <Logo light />
          <p className="mt-8 max-w-md font-display text-3xl leading-[1.5] font-light sm:text-4xl sm:leading-[1.5]">
            نربط الكفاءات بالفرص
          </p>
          <p className="mt-4 max-w-sm text-sm text-primary-foreground/65">
            منصة متخصصة في التوظيف والموارد البشرية تربط الباحثين عن عمل بأصحاب الأعمال.
          </p>
        </div>

        <nav aria-label="روابط الموقع" className="row-span-2 lg:col-span-2 lg:row-span-1">
          <h3 className={headingClass}>روابط الموقع</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.hash}>
                <Link to="/" hash={item.hash} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <h3 className={headingClass}>تواصل معنا</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                واتساب
              </a>
            </li>
            <li>
              <a href={TEL_HREF} className={linkClass}>
                <span dir="ltr">{PHONE_DISPLAY}</span>
              </a>
            </li>
            <li>
              <Link to="/contact" className={linkClass}>
                صفحة التواصل
              </Link>
            </li>
            <li>
              <Link to="/login" className={linkClass}>
                تسجيل الدخول
              </Link>
            </li>
          </ul>
        </div>

        <nav aria-label="روابط قانونية" className="lg:col-span-2">
          <h3 className={headingClass}>قانوني</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link to="/privacy" className={linkClass}>
                سياسة الخصوصية
              </Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>
                شروط الاستخدام
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p
          dir="ltr"
          aria-hidden="true"
          className="-mb-[0.16em] text-center font-latin text-[31vw] leading-[0.8] tracking-[0.04em] text-primary-foreground/[0.07] select-none lg:text-[19rem]"
        >
          JISR
        </p>
      </div>

      <div className="relative border-t border-primary-foreground/15 bg-navy">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-primary-foreground/60 sm:px-8">
          © {new Date().getFullYear()} جسر | JISR. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
