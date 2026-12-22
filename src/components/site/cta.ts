// Shared call-to-action styles so links and buttons look the same across the site.
// Compact, squared buttons; the arrow nudges forward (left in RTL) on hover.
const base =
  "inline-flex items-center justify-center gap-3 rounded-sm font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:-translate-x-1";

const sizes = {
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[0.95rem]",
} as const;

const variants = {
  primary: "bg-navy text-primary-foreground hover:bg-blue",
  teal: "bg-teal text-navy hover:bg-primary-foreground",
  outline:
    "border border-navy/25 text-navy hover:border-navy hover:bg-navy hover:text-primary-foreground",
  onDark:
    "border border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-navy",
} as const;

export function cta(variant: keyof typeof variants, size: keyof typeof sizes = "lg") {
  return `${base} ${sizes[size]} ${variants[variant]}`;
}

/** Text link with an arrow, for secondary actions. */
export const textLink =
  "link-underline inline-flex items-center gap-2 pb-1 font-medium [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:-translate-x-1";
