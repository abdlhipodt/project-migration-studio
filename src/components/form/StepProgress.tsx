/** Progress along a multi-step form, drawn as stations on one line. */
export function StepProgress({ steps, current }: { steps: readonly string[]; current: number }) {
  const percent = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 100;
  return (
    <div>
      <p className="flex items-baseline justify-between gap-4 text-sm text-muted-foreground">
        <span>
          الخطوة <span className="font-semibold text-navy">{current + 1}</span> من {steps.length}
        </span>
        <span className="font-medium text-navy sm:hidden">{steps[current]}</span>
      </p>
      <div
        role="progressbar"
        aria-label="التقدّم في النموذج"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={current + 1}
        aria-valuetext={`الخطوة ${current + 1} من ${steps.length}: ${steps[current] ?? ""}`}
        className="relative mt-4 h-px bg-navy/20"
      >
        <span
          className="absolute inset-y-0 start-0 -my-px h-[3px] bg-teal transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ol className="mt-3 hidden grid-flow-col auto-cols-fr text-sm sm:grid">
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === current ? "step" : undefined}
            className={
              index === current
                ? "font-semibold text-navy"
                : index < current
                  ? "text-teal-strong"
                  : "text-muted-foreground"
            }
          >
            <span dir="ltr" className="me-2 font-latin text-base">
              {String(index + 1).padStart(2, "0")}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
