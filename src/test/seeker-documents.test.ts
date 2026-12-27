import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteDraftFile, listDraftFiles } from "@/lib/drafts";
import {
  documentPath,
  readDocumentKind,
  uploadCandidateDocuments,
  uploadPendingDraftDocuments,
} from "@/lib/seeker-documents";
import { getSupabaseClient } from "@/lib/supabase";

vi.mock("@/lib/supabase", () => ({ getSupabaseClient: vi.fn() }));
vi.mock("@/lib/drafts", () => ({
  listDraftFiles: vi.fn(),
  deleteDraftFile: vi.fn().mockResolvedValue(undefined),
  loadDraft: vi.fn(),
}));

const pdf = () => new Blob(["%PDF-1.4"], { type: "application/pdf" });

function fakeClient(insertErrors: ({ code: string } | null)[] = []) {
  const uploads: string[] = [];
  const removed: string[] = [];
  const rows: Record<string, unknown>[] = [];
  const bucket = {
    upload: vi.fn((path: string) => {
      uploads.push(path);
      return Promise.resolve({ error: null });
    }),
    remove: vi.fn((paths: string[]) => {
      removed.push(...paths);
      return Promise.resolve({ error: null });
    }),
  };
  const storageFrom = vi.fn(() => bucket);
  const from = vi.fn(() => ({
    insert: (row: Record<string, unknown>) => {
      const error = insertErrors.shift() ?? null;
      if (!error) rows.push(row);
      return Promise.resolve({ error });
    },
    delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
  }));
  vi.mocked(getSupabaseClient).mockReturnValue({
    from,
    storage: { from: storageFrom },
  } as unknown as ReturnType<typeof getSupabaseClient>);
  return { uploads, removed, rows, storageFrom, from };
}

beforeEach(() => {
  vi.mocked(listDraftFiles).mockReset().mockResolvedValue([]);
  vi.mocked(deleteDraftFile).mockClear();
});

describe("private candidate documents", () => {
  it("stores each file in the private bucket under the owner's own folder and kind", async () => {
    const { uploads, rows, storageFrom, from } = fakeClient();
    await uploadCandidateDocuments("user-1", [{ file: pdf(), fileName: "cv.pdf", kind: "cv" }]);

    expect(storageFrom).toHaveBeenCalledWith("candidate-documents");
    expect(from).toHaveBeenCalledWith("candidate_documents");
    expect(uploads[0]).toMatch(/^user-1\/cv\/[0-9a-f-]+\.pdf$/);
    expect(rows[0]).toMatchObject({
      candidate_id: "user-1",
      kind: "cv",
      storage_path: uploads[0],
      file_name: "cv.pdf",
      mime_type: "application/pdf",
    });
    expect(documentPath("user-1", "avatar", "f1", "image/webp")).toBe("user-1/avatar/f1.webp");
    expect(() => documentPath("user-1", "cv", "f1", "text/html")).toThrow();
  });

  it("refuses a CV that is not a PDF and a photo that is a PDF, before uploading anything", async () => {
    const { uploads } = fakeClient();
    const image = new Blob(["x"], { type: "image/png" });
    await expect(
      uploadCandidateDocuments("user-1", [{ file: image, fileName: "cv.png", kind: "cv" }]),
    ).rejects.toThrow();
    await expect(
      uploadCandidateDocuments("user-1", [{ file: pdf(), fileName: "me.pdf", kind: "avatar" }]),
    ).rejects.toThrow();
    expect(uploads).toEqual([]);
  });

  it("keeps training certificates apart from certificates, also when read back", () => {
    expect(
      readDocumentKind({ kind: "certificate", storage_path: "u/training_certificate/a.pdf" }),
    ).toBe("training_certificate");
    expect(readDocumentKind({ kind: "photo", storage_path: "u/x/a.webp" })).toBe("avatar");
  });

  it("removes draft files only after every file and its record were saved", async () => {
    const draftFile = {
      id: "file-1",
      draftKey: "device:seeker-registration",
      slot: "cv",
      name: "cv.pdf",
      type: "application/pdf",
      blob: pdf(),
      originalSize: 8,
      finalSize: 8,
      optimized: false,
      aboveTarget: false,
      addedAt: 1,
    };
    vi.mocked(listDraftFiles).mockImplementation((_form, slot) =>
      Promise.resolve(slot === "cv" ? [draftFile] : []),
    );

    const failing = fakeClient([{ code: "42501" }]);
    await expect(uploadPendingDraftDocuments("user-1")).rejects.toBeTruthy();
    expect(deleteDraftFile).not.toHaveBeenCalled();
    // The file whose record could not be saved is taken back out of storage.
    expect(failing.removed).toEqual(failing.uploads);

    const working = fakeClient();
    await expect(uploadPendingDraftDocuments("user-1")).resolves.toBe(1);
    expect(working.rows).toHaveLength(1);
    expect(deleteDraftFile).toHaveBeenCalledWith("file-1");
  });
});
