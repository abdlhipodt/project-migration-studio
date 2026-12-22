import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const control =
  "block w-full rounded-sm border border-navy/25 bg-card px-3.5 text-base text-navy placeholder:text-muted-foreground/70 transition-colors hover:border-navy/50 focus:border-blue focus:outline-hidden focus:ring-2 focus:ring-blue/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

type Common = {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | undefined;
  className?: string;
  /** Hide the required/optional mark, for filters and search boxes. */
  hideMarker?: boolean;
};

function Marker({ required }: { required: boolean }) {
  return required ? (
    <span className="text-destructive">
      <span aria-hidden="true">*</span>
      <span className="sr-only"> (مطلوب)</span>
    </span>
  ) : (
    <span className="text-sm font-normal text-muted-foreground">(اختياري)</span>
  );
}

function Messages({
  hint,
  error,
  hintId,
  errorId,
}: {
  hint?: string | undefined;
  error?: string | undefined;
  hintId: string;
  errorId: string;
}) {
  return (
    <>
      {hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </>
  );
}

function describedBy(hint: string | undefined, error: string | undefined, id: string) {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return ids ? { "aria-describedby": ids } : {};
}

export function TextField({
  label,
  required = false,
  hideMarker = false,
  hint,
  error,
  className,
  value,
  onChange,
  type = "text",
  ltr = false,
  placeholder,
  autoComplete,
  inputMode,
}: Common & {
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "tel" | "email" | "date" | "number" | "password";
  /** Left-to-right content such as phone numbers and emails. */
  ltr?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 font-medium text-navy">
        {label} {hideMarker ? null : <Marker required={required} />}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        aria-invalid={error ? true : undefined}
        {...describedBy(hint, error, id)}
        {...(placeholder ? { placeholder } : {})}
        {...(autoComplete ? { autoComplete } : {})}
        {...(inputMode ? { inputMode } : {})}
        {...(ltr ? { dir: "ltr" as const } : {})}
        className={cn(control, "h-12", ltr && "text-end")}
      />
      <Messages hint={hint} error={error} hintId={`${id}-hint`} errorId={`${id}-error`} />
    </div>
  );
}

export function TextAreaField({
  label,
  required = false,
  hideMarker = false,
  hint,
  error,
  className,
  value,
  onChange,
  rows = 4,
  placeholder,
}: Common & {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 font-medium text-navy">
        {label} {hideMarker ? null : <Marker required={required} />}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        aria-invalid={error ? true : undefined}
        {...describedBy(hint, error, id)}
        {...(placeholder ? { placeholder } : {})}
        className={cn(control, "py-3 leading-[1.8]")}
      />
      <Messages hint={hint} error={error} hintId={`${id}-hint`} errorId={`${id}-error`} />
    </div>
  );
}

export function SelectField({
  label,
  required = false,
  hideMarker = false,
  hint,
  error,
  className,
  value,
  onChange,
  options,
  placeholder = "اختر",
}: Common & {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 font-medium text-navy">
        {label} {hideMarker ? null : <Marker required={required} />}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        aria-invalid={error ? true : undefined}
        {...describedBy(hint, error, id)}
        className={cn(control, "h-12", !value && "text-muted-foreground")}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <Messages hint={hint} error={error} hintId={`${id}-hint`} errorId={`${id}-error`} />
    </div>
  );
}

/** A small set of exclusive choices shown side by side. */
export function ChoiceField({
  label,
  required = false,
  hideMarker = false,
  hint,
  error,
  className,
  value,
  onChange,
  options,
}: Common & {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}) {
  const id = useId();
  return (
    <fieldset className={className} {...describedBy(hint, error, id)}>
      <legend className="mb-2 flex items-baseline gap-2 font-medium text-navy">
        {label} {hideMarker ? null : <Marker required={required} />}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-sm border border-navy/25 bg-card px-4 py-2.5 text-[0.95rem] text-navy transition-colors hover:border-navy/60 has-checked:border-navy has-checked:bg-navy has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-blue/40"
          >
            <input
              type="radio"
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
      <Messages hint={hint} error={error} hintId={`${id}-hint`} errorId={`${id}-error`} />
    </fieldset>
  );
}

/** Groups related fields under a short title inside a form step. */
export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-x-6 gap-y-6 sm:grid-cols-2", className)}>{children}</div>;
}
