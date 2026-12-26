import type { Tables } from "@/lib/database.types";
import { DOCUMENT_KINDS, type DocumentKindId } from "@/lib/domain";
import { deleteDraftFile, listDraftFiles, loadDraft } from "@/lib/drafts";
import { validateUpload } from "@/lib/file-optimization";
import { getSupabaseClient } from "@/lib/supabase";

/** cv, certificate, training_certificate or avatar. */
export type CandidateDocumentKind = DocumentKindId;

export type CandidateDocumentInput = {
  file: Blob;
  fileName: string;
  kind: CandidateDocumentKind;
};

export type CandidateDocument = Pick<
  Tables<"candidate_documents">,
  "id" | "storage_path" | "file_name" | "mime_type" | "size_bytes" | "created_at"
> & {
  kind: CandidateDocumentKind;
  /** Short-lived private link, or null when it could not be created. */
  url: string | null;
};

/** A failure whose message is already written for the visitor. */
export class DocumentError extends Error {}

export const DOCUMENTS_BUCKET = "candidate-documents";
export const REGISTRATION_DRAFT_ID = "seeker-registration";
export const MAX_DOCUMENTS_PER_KIND = 10;

const BUCKET = DOCUMENTS_BUCKET;
const MAX_SIZE = 10 * 1024 * 1024;
const SIGNED_URL_SECONDS = 60 * 60;

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

const EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Stored `kind` to try when the table's check constraint refuses the app's id. The folder in
 * the storage path always keeps the app's id, so the exact kind is still known on reading.
 */
const STORED_KIND_FALLBACK: Partial<Record<CandidateDocumentKind, string>> = {
  avatar: "photo",
  training_certificate: "certificate",
};

function kindInfo(kind: CandidateDocumentKind) {
  const info = DOCUMENT_KINDS.find((item) => item.id === kind);
  if (!info) throw new DocumentError("نوع المستند غير معروف.");
  return info;
}

/** `<account id>/<kind>/<file id>.<extension>`: the first folder is what the policies check. */
export function documentPath(
  candidateId: string,
  kind: CandidateDocumentKind,
  fileId: string,
  mimeType: string,
) {
  const extension = EXTENSIONS[mimeType];
  if (!candidateId || !extension) throw new DocumentError("نوع الملف غير مسموح.");
  return `${candidateId}/${kind}/${fileId}.${extension}`;
}

/** The app's kind of a stored row: from the path folder first, then from the stored kind. */
export function readDocumentKind(row: { kind: string; storage_path: string }): CandidateDocumentKind {
  const folder = row.storage_path.split("/")[1];
  const byFolder = DOCUMENT_KINDS.find((item) => item.id === folder);
  if (byFolder) return byFolder.id;
  if (row.kind === "photo") return "avatar";
  return DOCUMENT_KINDS.find((item) => item.id === row.kind)?.id ?? "certificate";
}

function checkDocument({ file, fileName, kind }: CandidateDocumentInput) {
  const mimeType = file.type;
  if (!ALLOWED_TYPES.includes(mimeType)) {
    throw new DocumentError(`نوع الملف غير مسموح: ${fileName}`);
  }
  if (file.size === 0 || file.size > MAX_SIZE) {
    throw new DocumentError(`حجم الملف غير مسموح: ${fileName}`);
  }
  // Same per-kind rules as the file picker: CV is PDF only, the photo is an image only.
  const problem = validateUpload(kindInfo(kind).upload, { type: mimeType, size: file.size });
  if (problem) throw new DocumentError(`${fileName}: ${problem}`);
}

/**
 * Uploads files into the signed-in candidate's own folder of the private bucket and records
 * each one in candidate_documents. All or nothing: if any file fails, the files and rows this
 * call already wrote are removed, so a retry never leaves duplicates.
 */
export async function uploadCandidateDocuments(
  candidateId: string,
  documents: CandidateDocumentInput[],
) {
  const supabase = getSupabaseClient();
  const uploaded: string[] = [];

  try {
    documents.forEach(checkDocument);

    for (const document of documents) {
      const { file, fileName, kind } = document;
      const mimeType = file.type;
      const storagePath = documentPath(candidateId, kind, crypto.randomUUID(), mimeType);

      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, file, {
        contentType: mimeType,
        upsert: false,
      });

      if (uploadError) throw uploadError;

      uploaded.push(storagePath);

      const row = {
        candidate_id: candidateId,
        storage_path: storagePath,
        file_name: fileName.trim().slice(0, 200) || "file",
        mime_type: mimeType,
        size_bytes: file.size,
      };
      let { error: databaseError } = await supabase
        .from("candidate_documents")
        .insert({ ...row, kind });
      const fallback = STORED_KIND_FALLBACK[kind];
      if (databaseError?.code === "23514" && fallback) {
        ({ error: databaseError } = await supabase
          .from("candidate_documents")
          .insert({ ...row, kind: fallback }));
      }

      if (databaseError) throw databaseError;
    }

    return uploaded;
  } catch (error) {
    for (const path of uploaded) {
      await supabase.storage.from(BUCKET).remove([path]);
      await supabase.from("candidate_documents").delete().eq("storage_path", path);
    }

    throw error;
  }
}

/** The signed-in candidate's documents, newest first, each with a private one-hour link. */
export async function listCandidateDocuments(candidateId: string): Promise<CandidateDocument[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("candidate_documents")
    .select("id, kind, storage_path, file_name, mime_type, size_bytes, created_at")
    .eq("candidate_id", candidateId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  if (!data.length) return [];

  const { data: links } = await supabase.storage.from(BUCKET).createSignedUrls(
    data.map((row) => row.storage_path),
    SIGNED_URL_SECONDS,
  );
  const urls = new Map((links ?? []).map((link) => [link.path, link.signedUrl]));
  return data.map((row) => ({
    id: row.id,
    storage_path: row.storage_path,
    file_name: row.file_name,
    mime_type: row.mime_type,
    size_bytes: row.size_bytes,
    created_at: row.created_at,
    kind: readDocumentKind(row),
    url: urls.get(row.storage_path) || null,
  }));
}

/** Removes the file, then its row. Repeating it after a partial failure is safe. */
export async function deleteCandidateDocument(document: { id: string; storage_path: string }) {
  const supabase = getSupabaseClient();
  const { error: fileError } = await supabase.storage.from(BUCKET).remove([document.storage_path]);
  if (fileError) throw fileError;
  const { error } = await supabase.from("candidate_documents").delete().eq("id", document.id);
  if (error) throw error;
}

/**
 * Adds one document. For a kind that holds a single file (CV, photo) the earlier files of that
 * kind are removed only after the new one is safely stored.
 */
export async function addCandidateDocument(
  candidateId: string,
  input: CandidateDocumentInput,
  existing: readonly CandidateDocument[],
) {
  await uploadCandidateDocuments(candidateId, [input]);
  if (!kindInfo(input.kind).single) return;
  for (const old of existing.filter((document) => document.kind === input.kind)) {
    await deleteCandidateDocument(old).catch(() => undefined);
  }
}

/** Draft slot of the registration form -> document kind. */
export const REGISTRATION_SLOTS = {
  cv: "cv",
  certificates: "certificate",
  training: "training_certificate",
  avatar: "avatar",
} as const satisfies Record<string, CandidateDocumentKind>;

export type RegistrationSlot = keyof typeof REGISTRATION_SLOTS;

export type PendingDocument = CandidateDocumentInput & { id: string };

/** Files of the registration draft that are still kept on this device. */
export async function listPendingDraftDocuments(): Promise<PendingDocument[]> {
  const found: PendingDocument[] = [];
  for (const slot of Object.keys(REGISTRATION_SLOTS) as RegistrationSlot[]) {
    for (const file of await listDraftFiles(REGISTRATION_DRAFT_ID, slot)) {
      if (!file.blob) continue;
      found.push({
        id: file.id,
        kind: REGISTRATION_SLOTS[slot],
        fileName: file.name,
        file: file.blob,
      });
    }
  }
  return found;
}

/** Email typed into the registration draft on this device, lower-cased; empty when none. */
export async function pendingDraftEmail() {
  const draft = await loadDraft(REGISTRATION_DRAFT_ID);
  return (draft?.values["email"] ?? "").trim().toLowerCase();
}

let uploadingPending: Promise<number> | undefined;

/**
 * Uploads the registration draft's files to the account, then drops them from the draft.
 * Calls that overlap share one run, so the same files are never uploaded twice.
 */
export function uploadPendingDraftDocuments(
  candidateId: string,
  extra: readonly PendingDocument[] = [],
) {
  uploadingPending ??= (async () => {
    const stored = await listPendingDraftDocuments().catch(() => []);
    const known = new Set(stored.map((file) => file.id));
    const all = [...stored, ...extra.filter((file) => !known.has(file.id))];
    if (!all.length) return 0;
    await uploadCandidateDocuments(candidateId, all);
    await Promise.all(all.map((file) => deleteDraftFile(file.id).catch(() => undefined)));
    return all.length;
  })().finally(() => {
    uploadingPending = undefined;
  });
  return uploadingPending;
}

export async function discardPendingDraftDocuments() {
  const files = await listPendingDraftDocuments();
  await Promise.all(files.map((file) => deleteDraftFile(file.id).catch(() => undefined)));
}
