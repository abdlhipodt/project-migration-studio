// Unfinished forms kept on the visitor's device in IndexedDB, so a draft survives a closed
// tab, a lost connection or a restarted phone. Browser-only: call from effects and handlers.
// A device copy is not a backup; account sync belongs to the backend stage.

/** Owner of drafts written before accounts exist: whoever uses this browser profile. */
export const DEVICE_OWNER = "device";

const DB_NAME = "jisr-drafts";
const DRAFTS = "drafts";
const FILES = "files";

export type FormDraft = {
  key: string;
  owner: string;
  formId: string;
  values: Record<string, string>;
  step: number;
  updatedAt: number;
};

export type DraftFile = {
  id: string;
  draftKey: string;
  slot: string;
  name: string;
  type: string;
  /** Null when the file itself could not be stored and must be picked again. */
  blob: Blob | null;
  originalSize: number;
  finalSize: number;
  optimized: boolean;
  aboveTarget: boolean;
  addedAt: number;
};

/** Drafts are stored per owner, so one account never reads another account's draft. */
export function draftKey(formId: string, owner: string = DEVICE_OWNER) {
  return `${owner}:${formId}`;
}

/** True when the visitor typed something worth offering to restore. */
export function hasDraftContent(values: Record<string, unknown>) {
  return Object.values(values).some((value) => typeof value === "string" && value.trim() !== "");
}

/** Puts saved values back into the form's own fields and keeps the step within range. */
export function restoreDraft<K extends string>(
  initial: Record<K, string>,
  saved: { values: Record<string, unknown>; step: number },
  stepCount: number,
) {
  const values = { ...initial };
  for (const name of Object.keys(initial) as K[]) {
    const value = saved.values[name];
    if (typeof value === "string") values[name] = value;
  }
  const step = Number.isInteger(saved.step)
    ? Math.min(Math.max(saved.step, 0), Math.max(stepCount - 1, 0))
    : 0;
  return { values, step };
}

/** Sends a form and removes its draft only once sending succeeded. False keeps the draft. */
export async function submitThenClear(submit: () => Promise<void>, clear: () => Promise<void>) {
  try {
    await submit();
  } catch {
    return false;
  }
  await clear().catch(() => undefined);
  return true;
}

let opening: Promise<IDBDatabase> | undefined;

function open() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore(DRAFTS, { keyPath: "key" });
      db.createObjectStore(FILES, { keyPath: "id" }).createIndex("draftKey", "draftKey");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open drafts"));
  });
  opening.catch(() => {
    opening = undefined;
  });
  return opening;
}

async function run<T>(
  stores: string[],
  mode: IDBTransactionMode,
  work: (tx: IDBTransaction) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const request = work(tx);
    tx.oncomplete = () => resolve(request ? request.result : undefined);
    const fail = () => reject(tx.error ?? new Error("Draft storage failed"));
    tx.onerror = fail;
    tx.onabort = fail;
  });
}

export async function loadDraft(formId: string, owner: string = DEVICE_OWNER) {
  const found = await run<FormDraft | undefined>([DRAFTS], "readonly", (tx) =>
    tx.objectStore(DRAFTS).get(draftKey(formId, owner)),
  );
  return found ?? null;
}

export async function saveDraft(
  formId: string,
  values: Record<string, string>,
  step: number,
  owner: string = DEVICE_OWNER,
) {
  const draft: FormDraft = {
    key: draftKey(formId, owner),
    owner,
    formId,
    values,
    step,
    updatedAt: Date.now(),
  };
  await run([DRAFTS], "readwrite", (tx) => tx.objectStore(DRAFTS).put(draft));
}

/** Removes a draft together with every file kept for it. */
export async function clearDraft(formId: string, owner: string = DEVICE_OWNER) {
  const key = draftKey(formId, owner);
  await run([DRAFTS, FILES], "readwrite", (tx) => {
    tx.objectStore(DRAFTS).delete(key);
    const files = tx.objectStore(FILES);
    const cursor = files.index("draftKey").openKeyCursor(IDBKeyRange.only(key));
    cursor.onsuccess = () => {
      const current = cursor.result;
      if (!current) return;
      files.delete(current.primaryKey);
      current.continue();
    };
  });
}

export async function saveDraftFile(file: DraftFile) {
  await run([FILES], "readwrite", (tx) => tx.objectStore(FILES).put(file));
}

export async function deleteDraftFile(id: string) {
  await run([FILES], "readwrite", (tx) => tx.objectStore(FILES).delete(id));
}

export async function listDraftFiles(formId: string, slot: string, owner: string = DEVICE_OWNER) {
  const all = await run<DraftFile[]>([FILES], "readonly", (tx) =>
    tx
      .objectStore(FILES)
      .index("draftKey")
      .getAll(IDBKeyRange.only(draftKey(formId, owner))),
  );
  return (all ?? []).filter((file) => file.slot === slot).sort((a, b) => a.addedAt - b.addedAt);
}
