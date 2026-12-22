const ALLOWED_STANDARD_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]);

const HEIC_EXTENSION_PATTERN = /\.(heic|heif)$/i;
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export const IMAGE_ACCEPT_ATTR =
  'image/png,image/jpeg,image/webp,image/gif,image/heic,image/heif,.heic,.heif';

export type FileReadResult =
  | { ok: true; dataUrl: string; fileName: string; convertedFromHeic: boolean }
  | { ok: false; error: string };

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        resolve(reader.result);
      } else {
        reject(new Error('Could not decode the selected image file.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Failed reading image data from disk.'));
    };
    reader.readAsDataURL(blob);
  });
}

async function detectHeicFile(file: File): Promise<boolean> {
  if (HEIC_MIME_TYPES.has(file.type.toLowerCase()) || HEIC_EXTENSION_PATTERN.test(file.name)) {
    return true;
  }
  // Windows/Chrome often leaves file.type empty for HEIC/HEIF files; verify magic bytes.
  if (!ALLOWED_STANDARD_TYPES.has(file.type)) {
    try {
      const { isHeic } = await import('heic-to');
      return await isHeic(file);
    } catch {
      return false;
    }
  }
  return false;
}

export async function readLocalImageFile(file: File): Promise<FileReadResult> {
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'File is larger than 20 MB. Please choose a smaller image.',
    };
  }

  const isHeicFile = await detectHeicFile(file);

  if (!isHeicFile && !ALLOWED_STANDARD_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Unsupported format. Please upload PNG, JPG, WEBP, GIF, or HEIC/HEIF.',
    };
  }

  try {
    if (isHeicFile) {
      const { heicTo } = await import('heic-to');
      const pngBlob = await heicTo({
        blob: file,
        type: 'image/png',
      });
      const dataUrl = await blobToDataUrl(pngBlob);
      return {
        ok: true,
        dataUrl,
        fileName: file.name,
        convertedFromHeic: true,
      };
    }

    const dataUrl = await blobToDataUrl(file);
    return {
      ok: true,
      dataUrl,
      fileName: file.name,
      convertedFromHeic: false,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Image conversion failed.';
    return {
      ok: false,
      error: isHeicFile
        ? `Could not decode HEIC image (${detail}). Try exporting as JPG/PNG if the file is corrupted.`
        : detail,
    };
  }
}
