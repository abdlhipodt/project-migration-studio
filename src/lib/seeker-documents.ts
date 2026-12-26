import { getSupabaseClient } from "@/lib/supabase";

export type CandidateDocumentKind =
  | "cv"
  | "certificate"
  | "training_certificate"
  | "photo";

export type CandidateDocumentInput = {
  file: Blob;
  fileName: string;
  kind: CandidateDocumentKind;
};

const BUCKET = "candidate-documents";
const MAX_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function uploadCandidateDocuments(
  candidateId: string,
  documents: CandidateDocumentInput[],
) {
  const supabase = getSupabaseClient();
  const uploaded: string[] = [];

  for (const document of documents) {
    const { file, fileName, kind } = document;
    const mimeType = file.type || "application/octet-stream";

    if (!ALLOWED_TYPES.includes(mimeType)) {
      throw new Error(`نوع الملف غير مسموح: ${fileName}`);
    }

    if (file.size === 0 || file.size > MAX_SIZE) {
      throw new Error(`حجم الملف غير مسموح: ${fileName}`);
    }

    const extension = fileName.split(".").pop() || "file";
    const storagePath =
      `${candidateId}/${kind}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, file, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    uploaded.push(storagePath);

    const { error: databaseError } = await supabase
      .from("candidate_documents")
      .insert({
        candidate_id: candidateId,
        kind,
        storage_path: storagePath,
        file_name: fileName,
        mime_type: mimeType,
        size_bytes: file.size,
      });

    if (databaseError) {
      await supabase.storage.from(BUCKET).remove([storagePath]);
      throw databaseError;
    }
  }

  return uploaded;
}￼Enter
