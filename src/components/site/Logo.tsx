import { cn } from "@/lib/utils";

/** The JISR mark: a single span with its hangers, anchored on two banks. */
export function BridgeMark({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 26"
      className={cn("h-6 w-11", light ? "text-primary-foreground" : "text-navy", className)}
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M4 21 Q24 -11 44 21" strokeWidth="2" />
        <path d="M14 11.5V21M24 5.5V21M34 11.5V21" strokeWidth="1.1" opacity="0.55" />
        <path d="M0 21H48" strokeWidth="2" />
      </g>
      <circle cx="4" cy="21" r="3" className="fill-teal" />
      <circle cx="44" cy="21" r="3" className="fill-teal" />
    </svg>
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BridgeMark light={light} />
      <span className="flex items-baseline gap-2.5 leading-none">
        <span
          className={cn(
            "font-display text-[1.6rem] font-semibold",
            light ? "text-primary-foreground" : "text-navy",
          )}
        >
          جسر
        </span>
        <span
          dir="ltr"
          className={cn(
            "font-latin text-lg tracking-[0.2em]",
            light ? "text-primary-foreground/70" : "text-navy/60",
          )}
        >
          JISR
        </span>
      </span>
    </span>
  );
}
