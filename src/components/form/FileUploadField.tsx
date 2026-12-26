import { useEffect, useId, useRef, useState } from "react";

import { deleteDraftFile, draftKey, listDraftFiles, saveDraftFile } from "@/lib/drafts";
import {
  formatBytes,
  isImageType,
  optimizeUpload,
  UPLOAD_RULES,
  validateUpload,
  type UploadKind,
} from "@/lib/file-optimization";

type Item = {
  id: string;
  name: string;
  url: string;
  /** The prepared file itself, once it is ready. */
  blob: Blob | null;
  isImage: boolean;
  originalSize: number;
  finalSize: number;
  progress: number;
  ready: boolean;
  optimized: boolean;
  aboveTarget: boolean;
  /** Whether the file itself is kept with the draft on this device. */
  stored: "none" | "saving" | "saved" | "failed";
  /** A file from an earlier visit whose content was not kept and must be picked again. */
  missing: boolean;
};

/** A checked and prepared file, ready to be uploaded when the form is sent. */
export type PreparedFile = { id: string; name: string; blob: Blob };

/**
 * Picks, checks and prepares private documents. Files stay in the browser: previews are
 * in-memory, and with `draft` the prepared file is kept in the device draft so it can be
 * restored. The field never uploads by itself: it reports the prepared files through
 * `onFilesChange`, and the form sends them to private storage when it is submitted.
 */
export function FileUploadField({
  kind,
  label,
  hint,
  multiple = false,
  draft,
  onCountChange,
  onFilesChange,
  uploadsOnSubmit = false,
}: {
  kind: UploadKind;
  label: string;
  hint: string;
  multiple?: boolean;
  /** Keeps the files of this field with the form's draft. */
  draft?: { formId: string; slot: string };
  onCountChange?: (count: number) => void;
  /** Prepared files of this field, and whether any file is still being prepared. */
  onFilesChange?: (files: PreparedFile[], busy: boolean) => void;
  /** True when the form uploads these files to the account on submit. */
  uploadsOnSubmit?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const urls = useRef(new Set<string>());
  const rule = UPLOAD_RULES[kind];

  useEffect(() => {
    onCountChange?.(items.length);
  }, [items.length, onCountChange]);

  const report = useRef(onFilesChange);
  useEffect(() => {
    report.current = onFilesChange;
  });
  useEffect(() => {
    const ready: PreparedFile[] = [];
    for (const item of items) {
      if (item.ready && item.blob) ready.push({ id: item.id, name: item.name, blob: item.blob });
    }
    report.current?.(
      ready,
      items.some((item) => !item.ready),
    );
  }, [items]);

  // Release in-memory previews when the field goes away.
  useEffect(() => {
    const held = urls.current;
    return () => held.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  // Bring back the files kept with the draft.
  const formId = draft?.formId;
  const slot = draft?.slot;
  useEffect(() => {
    if (!formId || !slot) return;
    let cancelled = false;
    listDraftFiles(formId, slot)
      .then((files) => {
        if (cancelled || !files.length) return;
        const restored = files.map((file): Item => {
          const url = file.blob ? URL.createObjectURL(file.blob) : "";
          if (url) urls.current.add(url);
          return {
            id: file.id,
            name: file.name,
            url,
            blob: file.blob,
            isImage: isImageType(file.type),
            originalSize: file.originalSize,
            finalSize: file.finalSize,
            progress: 100,
            ready: true,
            optimized: file.optimized,
            aboveTarget: file.aboveTarget,
            stored: file.blob ? "saved" : "failed",
            missing: !file.blob,
          };
        });
        setItems((list) => {
          const known = new Set(list.map((item) => item.id));
          return [...restored.filter((item) => !known.has(item.id)), ...list];
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [formId, slot]);

  /** Keeps the prepared file with the draft; if that fails, keeps its name as a reminder. */
  const store = async (itemId: string, file: File, result: Blob, info: Partial<Item>) => {
    if (!draft) return;
    const record = {
      id: itemId,
      draftKey: draftKey(draft.formId),
      slot: draft.slot,
      name: file.name,
      type: result.type || file.type,
      originalSize: file.size,
      finalSize: result.size,
      optimized: Boolean(info.optimized),
      aboveTarget: Boolean(info.aboveTarget),
      addedAt: Date.now(),
    };
    try {
      await saveDraftFile({ ...record, blob: result });
      patch(itemId, { stored: "saved" });
    } catch {
      patch(itemId, { stored: "failed" });
      await saveDraftFile({ ...record, blob: null }).catch(() => undefined);
    }
  };

  const patch = (itemId: string, change: Partial<Item>) =>
    setItems((list) => list.map((item) => (item.id === itemId ? { ...item, ...change } : item)));

  const remove = (item: Item) => {
    if (item.url) URL.revokeObjectURL(item.url);
    urls.current.delete(item.url);
    if (draft) void deleteDraftFile(item.id).catch(() => undefined);
    setItems((list) => list.filter((entry) => entry.id !== item.id));
  };

  const addFiles = async (files: File[]) => {
    const problems: string[] = [];
    const accepted = (multiple ? files : files.slice(0, 1)).filter((file) => {
      const problem = validateUpload(kind, file);
      if (problem) problems.push(`${file.name}: ${problem}`);
      return !problem;
    });
    setErrors(problems);
    if (!multiple && accepted.length) items.forEach(remove);

    for (const file of accepted) {
      const itemId = crypto.randomUUID();
      const initialUrl = URL.createObjectURL(file);
      urls.current.add(initialUrl);
      setItems((list) => [
        ...(multiple ? list : []),
        {
          id: itemId,
          name: file.name,
          url: initialUrl,
          blob: null,
          isImage: isImageType(file.type),
          originalSize: file.size,
          finalSize: file.size,
          progress: 0,
          ready: false,
          optimized: false,
          aboveTarget: false,
          stored: draft ? "saving" : "none",
          missing: false,
        },
      ]);
      try {
        const result = await optimizeUpload(kind, file, (progress) => patch(itemId, { progress }));
        let url = initialUrl;
        if (result.optimized) {
          url = URL.createObjectURL(result.blob);
          urls.current.add(url);
          URL.revokeObjectURL(initialUrl);
          urls.current.delete(initialUrl);
        }
        patch(itemId, {
          url,
          blob: result.blob,
          finalSize: result.blob.size,
          optimized: result.optimized,
          aboveTarget: result.aboveTarget,
          progress: 100,
          ready: true,
        });
        await store(itemId, file, result.blob, result);
      } catch {
        patch(itemId, { blob: file, progress: 100, ready: true });
        await store(itemId, file, file, {});
      }
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <label htmlFor={id} className="font-medium text-navy">
          {label} <span className="text-sm font-normal text-muted-foreground">(اختياري)</span>
        </label>
        <span className="text-sm text-muted-foreground">
          الحجم المستهدف: <span dir="ltr">{formatBytes(rule.targetBytes)}</span>
        </span>
      </div>
      <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">
        {hint}
      </p>

      <input
        ref={input}
        id={id}
        type="file"
        accept={rule.accept.join(",")}
        multiple={multiple}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) void addFiles(files);
        }}
        className="mt-3 block w-full cursor-pointer rounded-sm border border-dashed border-navy/30 bg-card text-sm text-muted-foreground transition-colors file:me-4 file:cursor-pointer file:border-0 file:bg-navy file:px-4 file:py-3 file:text-sm file:font-medium file:text-primary-foreground hover:border-navy/60 focus-visible:ring-2 focus-visible:ring-blue/30 focus-visible:outline-hidden"
      />

      {errors.length ? (
        <ul role="alert" className="mt-2 space-y-1 text-sm font-medium text-destructive">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}

      {items.length ? (
        <ul className="mt-3 border-t border-navy/15">
          {items.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-b border-navy/15 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              {item.isImage && item.url ? (
                <img
                  src={item.url}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 rounded-sm object-cover"
                />
              ) : (
                <span
                  dir="ltr"
                  className="inline-flex size-12 items-center justify-center rounded-sm bg-secondary text-xs font-semibold text-blue"
                >
                  {item.isImage ? "IMG" : "PDF"}
                </span>
              )}
              <div className="min-w-0">
                <p dir="auto" className="truncate text-sm font-medium text-navy">
                  {item.name}
                </p>
                {item.ready ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {item.optimized ? (
                      <>
                        الأصلي <span dir="ltr">{formatBytes(item.originalSize)}</span> ← بعد التحسين{" "}
                        <span dir="ltr" className="font-medium text-teal-strong">
                          {formatBytes(item.finalSize)}
                        </span>
                      </>
                    ) : (
                      <>
                        الحجم <span dir="ltr">{formatBytes(item.finalSize)}</span> — دون تعديل
                      </>
                    )}
                    {item.aboveTarget ? "، أكبر من المستهدف حفاظًا على الوضوح" : ""}
                    {item.stored === "saved" ? (
                      <span className="block text-teal-strong">
                        محفوظ مع المسودة على هذا الجهاز
                        {uploadsOnSubmit ? "، ويُرفع إلى حسابك الخاص عند إنهاء التسجيل." : "."}
                      </span>
                    ) : null}
                    {item.stored === "failed" ? (
                      <span className="block font-medium text-destructive">
                        {item.missing
                          ? "لم يُحفظ هذا الملف في المسودة. أعد اختياره من جديد."
                          : "تعذر حفظ هذا الملف في المسودة، وستحتاج إلى إعادة اختياره إذا غادرت الصفحة."}
                      </span>
                    ) : null}
                  </p>
                ) : (
                  <div className="mt-2">
                    <div
                      role="progressbar"
                      aria-label={`تجهيز ${item.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.progress}
                      className="h-1 bg-navy/10"
                    >
                      <span
                        className="block h-full bg-teal transition-[width]"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      جارٍ التجهيز… <span dir="ltr">{item.progress}%</span>
                    </p>
                  </div>
                )}
              </div>
              <div className="col-start-2 mt-2 flex items-center gap-5 text-sm sm:col-start-3 sm:mt-0">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline pb-0.5 font-medium text-blue"
                  >
                    معاينة
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="link-underline pb-0.5 font-medium text-destructive"
                  aria-label={`حذف ${item.name}`}
                >
                  حذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
