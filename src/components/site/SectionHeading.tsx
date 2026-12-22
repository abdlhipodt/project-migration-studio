import { cn } from "@/lib/utils";

/** Editorial section opener: serif index numeral, hairline, label, then a light display title. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  onDark = false,
  className,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <p
        className={cn(
          "flex items-center gap-3 text-sm font-medium",
          onDark ? "text-primary-foreground/70" : "text-foreground/70",
        )}
      >
        {index ? (
          <span
            dir="ltr"
            className={cn(
              "font-latin text-2xl leading-none",
              onDark ? "text-teal" : "text-teal-strong",
            )}
          >
            {index}
          </span>
        ) : null}
        <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
        <span>{eyebrow}</span>
      </p>
      <h2
        className={cn(
          "mt-6 text-[2rem] leading-[1.4] font-light sm:text-[2.75rem] lg:text-5xl lg:leading-[1.35]",
          onDark ? "text-primary-foreground" : "text-navy",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-5 max-w-xl text-base sm:text-lg",
            onDark ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
