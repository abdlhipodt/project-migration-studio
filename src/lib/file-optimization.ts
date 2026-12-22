// Client-side checks and optimisation applied to a file before it is uploaded.
// Documents stay private: nothing here creates a public URL, only in-memory previews.

export type UploadKind = "avatar" | "certificate" | "cv";

type UploadRule = {
  accept: readonly string[];
  /** Largest file a visitor may pick. */
  maxInputBytes: number;
  /** Size we aim for after optimisation. */
  targetBytes: number;
  /** Longest image edge after resizing. */
  maxDimension: number;
  /** Lowest quality we accept; documents keep a higher floor so text stays readable. */
  minQuality: number;
  /** Whether the image may be shrunk further when quality alone is not enough. */
  allowExtraDownscale: boolean;
};

const KB = 1024;
const MB = 1024 * KB;
const IMAGES = ["image/jpeg", "image/png", "image/webp"] as const;

export const UPLOAD_RULES: Record<UploadKind, UploadRule> = {
  avatar: {
    accept: IMAGES,
    maxInputBytes: 10 * MB,
    targetBytes: 200 * KB,
    maxDimension: 800,
    minQuality: 0.6,
    allowExtraDownscale: true,
  },
  certificate: {
    accept: [...IMAGES, "application/pdf"],
    maxInputBytes: 10 * MB,
    targetBytes: 300 * KB,
    maxDimension: 2000,
    minQuality: 0.72,
    allowExtraDownscale: false,
  },
  cv: {
    accept: ["application/pdf"],
    maxInputBytes: 5 * MB,
    targetBytes: 500 * KB,
    maxDimension: 0,
    minQuality: 1,
    allowExtraDownscale: false,
  },
};

export function formatBytes(bytes: number) {
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / KB))} KB`;
}

export function isImageType(type: string) {
  return (IMAGES as readonly string[]).includes(type);
}

/** Returns an Arabic message when the file may not be used, otherwise undefined. */
export function validateUpload(
  kind: UploadKind,
  file: { type: string; size: number },
): string | undefined {
  const rule = UPLOAD_RULES[kind];
  if (!rule.accept.includes(file.type)) {
    return kind === "cv"
      ? "السيرة الذاتية تُقبل بصيغة PDF فقط."
      : kind === "avatar"
        ? "الصورة الشخصية تُقبل بصيغة JPG أو PNG أو WebP."
        : "الشهادات تُقبل بصيغة PDF أو JPG أو PNG أو WebP.";
  }
  if (file.size === 0) return "الملف فارغ.";
  if (file.size > rule.maxInputBytes) {
    return `حجم الملف أكبر من الحد المسموح (${formatBytes(rule.maxInputBytes)}).`;
  }
  return undefined;
}

/** Scales a size down so its longest edge fits within max, never up. */
export function fitWithin(width: number, height: number, max: number) {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export type OptimizedFile = {
  blob: Blob;
  /** False when the original was kept (PDFs, or images that would not get smaller). */
  optimized: boolean;
  /** True when the result is still above the target because quality was protected. */
  aboveTarget: boolean;
};

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Prepares a file for upload. Images are resized and converted to WebP (JPEG where the
 * browser cannot encode WebP). PDFs are never rewritten here: re-encoding a PDF in the
 * browser can damage text and signatures, so they are only checked against the target.
 */
export async function optimizeUpload(
  kind: UploadKind,
  file: File,
  onProgress: (percent: number) => void,
): Promise<OptimizedFile> {
  const rule = UPLOAD_RULES[kind];
  if (!isImageType(file.type)) {
    onProgress(100);
    return { blob: file, optimized: false, aboveTarget: file.size > rule.targetBytes };
  }

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    onProgress(100);
    return { blob: file, optimized: false, aboveTarget: file.size > rule.targetBytes };
  }

  const qualities = [0.86, 0.78, 0.72, 0.66, 0.6].filter((q) => q >= rule.minQuality);
  const rounds = rule.allowExtraDownscale ? 3 : 1;
  const total = qualities.length * rounds;
  let size = fitWithin(bitmap.width, bitmap.height, rule.maxDimension);
  let best: Blob | null = null;
  let done = 0;

  search: for (let round = 0; round < rounds; round += 1) {
    canvas.width = size.width;
    canvas.height = size.height;
    context.drawImage(bitmap, 0, 0, size.width, size.height);
    for (const quality of qualities) {
      let blob = await encode(canvas, "image/webp", quality);
      if (!blob || blob.type !== "image/webp") blob = await encode(canvas, "image/jpeg", quality);
      done += 1;
      onProgress(Math.min(95, Math.round((done / total) * 100)));
      if (blob && (!best || blob.size < best.size)) best = blob;
      if (best && best.size <= rule.targetBytes) break search;
    }
    size = { width: Math.round(size.width * 0.8), height: Math.round(size.height * 0.8) };
  }

  bitmap.close();
  onProgress(100);
  if (!best || best.size >= file.size) {
    return { blob: file, optimized: false, aboveTarget: file.size > rule.targetBytes };
  }
  return { blob: best, optimized: true, aboveTarget: best.size > rule.targetBytes };
}
