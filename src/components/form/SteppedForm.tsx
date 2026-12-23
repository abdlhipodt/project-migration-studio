import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { cta, textLink } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import {
  clearDraft,
  hasDraftContent,
  loadDraft,
  restoreDraft,
  saveDraft,
  submitThenClear,
  type FormDraft,
} from "@/lib/drafts";
import { DRAFT_NOTICE, WHATSAPP_HREF } from "@/lib/site-content";
import { validateFields, type FieldRule } from "@/lib/validation";

import { StepProgress } from "./StepProgress";

const SAVE_DELAY_MS = 500;
const RETRY_DELAY_MS = 4000;

type SaveStatus = "idle" | "saving" | "saved" | "error";
type SubmitState = "idle" | "sending" | "failed" | "sent";

type StepControls = {
  step: number;
  done: boolean;
  next: () => void;
  back: () => void;
  restart: () => void;
  top: RefObject<HTMLDivElement | null>;
  /** "prompt" while an earlier draft waits for the visitor's choice. */
  draftPhase: "checking" | "prompt" | "active";
  draftSavedAt: number | undefined;
  saveStatus: SaveStatus;
  resumeDraft: () => void;
  discardDraft: () => void;
  submitState: SubmitState;
};

type FormOptions<K extends string> = {
  /** Keeps the form as a draft on this device under this id. */
  draftId?: string;
  /**
   * Sends the finished form. The draft is removed only after this resolves; resolving with
   * "keep-draft" keeps it, for a send that still waits on the visitor (such as confirming an email).
   */
  submit?: (values: Record<K, string>) => Promise<void | "keep-draft">;
};

/**
 * State for a form split into steps: values, per-field errors, moving between steps, and
 * the draft that is saved after every change and offered again on the next visit.
 * A step only advances when its own fields pass validation.
 */
export function useSteppedForm<K extends string>(
  initial: Record<K, string>,
  rules: Partial<Record<K, FieldRule>>,
  stepFields: readonly (readonly K[])[],
  options: FormOptions<K> = {},
) {
  const { draftId, submit } = options;
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [draftPhase, setDraftPhase] = useState<StepControls["draftPhase"]>(
    draftId ? "checking" : "active",
  );
  const [found, setFound] = useState<FormDraft | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const top = useRef<HTMLDivElement>(null);
  const latest = useRef({ values, step });
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    latest.current = { values, step };
  });

  // Look for a draft left by an earlier visit.
  useEffect(() => {
    if (!draftId) return;
    let cancelled = false;
    loadDraft(draftId)
      .then((draft) => {
        if (cancelled) return;
        if (draft && hasDraftContent(draft.values)) {
          setFound(draft);
          setDraftPhase("prompt");
        } else {
          setDraftPhase("active");
        }
      })
      .catch(() => {
        if (!cancelled) setDraftPhase("active");
      });
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  const persist = useCallback(() => {
    if (!draftId) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    dirty.current = false;
    saveDraft(draftId, latest.current.values, latest.current.step)
      .then(() => {
        if (!dirty.current) setSaveStatus("saved");
      })
      .catch(() => {
        dirty.current = true;
        setSaveStatus("error");
        timer.current = setTimeout(persist, RETRY_DELAY_MS);
      });
  }, [draftId]);

  // Save shortly after the last change, so typing never waits on storage.
  useEffect(() => {
    if (!draftId || draftPhase !== "active" || !dirty.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(persist, SAVE_DELAY_MS);
  }, [values, step, draftPhase, draftId, persist]);

  // Do not lose the last keystrokes when the tab is hidden, closed or the page is left.
  useEffect(() => {
    if (!draftId) return;
    const flush = () => {
      if (timer.current !== undefined) persist();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [draftId, persist]);

  const touch = () => {
    if (!draftId) return;
    dirty.current = true;
    if (draftPhase === "active") setSaveStatus("saving");
  };

  const toTop = () =>
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: "start" });
      top.current?.focus({ preventScroll: true });
    });

  /** Props for one field component: value, change handler, error and required mark. */
  const field = (name: K) => ({
    value: values[name],
    onChange: (value: string) => {
      setValues((previous) => ({ ...previous, [name]: value }) as Record<K, string>);
      setErrors((previous) => {
        if (!previous[name]) return previous;
        const rest = { ...previous };
        delete rest[name];
        return rest;
      });
      setSubmitState((current) => (current === "failed" ? "idle" : current));
      touch();
    },
    error: errors[name],
    required: Boolean(rules[name]?.required),
  });

  const next = () => {
    if (submitState === "sending") return;
    const found = validateFields(values, rules, stepFields[step] ?? []);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() =>
        top.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    if (step < stepFields.length - 1) {
      setStep(step + 1);
      touch();
      toTop();
      return;
    }
    if (!submit) {
      setDone(true);
      toTop();
      return;
    }
    // Keep the newest values on the device before trying to send them.
    persist();
    setSubmitState("sending");
    let keepDraft = false;
    void submitThenClear(
      async () => {
        keepDraft = (await submit(values)) === "keep-draft";
      },
      () => (draftId && !keepDraft ? clearDraft(draftId) : Promise.resolve()),
    ).then((sent) => {
      if (!sent) {
        setSubmitState("failed");
        return;
      }
      clearTimeout(timer.current);
      timer.current = undefined;
      dirty.current = false;
      setSubmitState("sent");
      setDone(true);
      toTop();
    });
  };

  const back = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    touch();
    toTop();
  };

  const restart = () => {
    setDone(false);
    toTop();
  };

  const resumeDraft = () => {
    if (found) {
      const restored = restoreDraft(initial, found, stepFields.length);
      setValues(restored.values);
      setStep(restored.step);
      setSaveStatus("saved");
    }
    dirty.current = false;
    setFound(null);
    setDraftPhase("active");
    toTop();
  };

  const discardDraft = () => {
    if (draftId) void clearDraft(draftId).catch(() => undefined);
    dirty.current = false;
    setValues(initial);
    setErrors({});
    setStep(0);
    setSaveStatus("idle");
    setFound(null);
    setDraftPhase("active");
    toTop();
  };

  const controls: StepControls = {
    step,
    done,
    next,
    back,
    restart,
    top,
    draftPhase,
    draftSavedAt: found?.updatedAt,
    saveStatus,
    resumeDraft,
    discardDraft,
    submitState,
  };
  return { values, field, step, controls };
}

const SAVE_TEXT: Record<Exclude<SaveStatus, "idle">, { text: string; tone: string }> = {
  saving: { text: "جارٍ الحفظ...", tone: "text-muted-foreground" },
  saved: { text: "تم حفظ بياناتك.", tone: "text-teal-strong" },
  error: { text: "تعذر الحفظ، سنحاول مجدداً.", tone: "text-destructive" },
};

/** Frame of a stepped form: draft prompt, progress, step title, navigation, end screen. */
export function SteppedForm({
  steps,
  controls,
  submitLabel,
  doneTitle,
  doneText,
  draftPrompt,
  resumeLabel,
  freshLabel,
  submitError,
  children,
}: {
  steps: readonly string[];
  controls: StepControls;
  submitLabel: string;
  doneTitle: string;
  doneText: string;
  /** Question shown when an unfinished draft is found. */
  draftPrompt: string;
  resumeLabel: string;
  freshLabel: string;
  /** Specific reason the last send failed; replaces the general message. */
  submitError?: string | null;
  children: ReactNode;
}) {
  const { step, done, next, back, restart, top, draftPhase, saveStatus, submitState } = controls;
  const last = step === steps.length - 1;
  const sending = submitState === "sending";
  const save = saveStatus === "idle" ? null : SAVE_TEXT[saveStatus];

  return (
    <div ref={top} tabIndex={-1} className="outline-hidden">
      {draftPhase === "prompt" ? (
        <div className="border-t-2 border-teal bg-card px-5 py-8 sm:px-10 sm:py-12">
          <h2 className="text-2xl leading-[1.5] font-medium text-navy">{draftPrompt}</h2>
          {controls.draftSavedAt ? (
            <p className="mt-3 text-muted-foreground">
              آخر حفظ على هذا الجهاز:{" "}
              {new Date(controls.draftSavedAt).toLocaleString("ar", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={controls.resumeDraft} className={cta("primary")}>
              {resumeLabel}
            </button>
            <button type="button" onClick={controls.discardDraft} className={cta("outline")}>
              {freshLabel}
            </button>
          </div>
        </div>
      ) : done ? (
        <div className="border-t-2 border-teal bg-card px-5 py-8 sm:px-10 sm:py-12">
          <h2 className="text-2xl leading-[1.5] font-medium text-navy sm:text-3xl">{doneTitle}</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">{doneText}</p>
          {submitState === "sent" ? null : <Notice className="mt-6">{DRAFT_NOTICE}</Notice>}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className={cta("primary")}
            >
              تواصل معنا عبر واتساب
            </a>
            {submitState === "sent" ? null : (
              <button type="button" onClick={restart} className={`${textLink} text-navy`}>
                العودة إلى النموذج
              </button>
            )}
          </div>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            next();
          }}
        >
          <StepProgress steps={steps} current={step} />
          <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-2xl font-medium text-navy">{steps[step]}</h2>
            <p role="status" aria-live="polite" className={`text-sm ${save?.tone ?? ""}`}>
              {save?.text}
            </p>
          </div>
          <div className="mt-6">{children}</div>
          {submitState === "failed" ? (
            <p role="alert" className="mt-8 font-medium text-destructive">
              {submitError ??
                "تعذر إرسال البيانات. بياناتك ما زالت محفوظة، ويمكنك إعادة المحاولة."}
            </p>
          ) : null}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-navy/15 pt-6">
            {step > 0 ? (
              <button type="button" onClick={back} disabled={sending} className={cta("outline")}>
                السابق
              </button>
            ) : (
              <span />
            )}
            <button type="submit" disabled={sending} className={cta("primary")}>
              {sending
                ? "جارٍ الإرسال..."
                : submitState === "failed"
                  ? "إعادة المحاولة"
                  : last
                    ? submitLabel
                    : "التالي"}
              <ArrowLeft />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
