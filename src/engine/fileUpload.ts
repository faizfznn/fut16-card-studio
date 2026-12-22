const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

export type FileReadResult =
  | { ok: true; dataUrl: string; fileName: string }
  | { ok: false; error: string };

export async function readLocalImageFile(file: File): Promise<FileReadResult> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Unsupported image format. Please upload PNG, JPG, or WEBP.',
    };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'File is larger than 12 MB. Please choose a smaller image.',
    };
  }

  return new Promise<FileReadResult>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        resolve({ ok: true, dataUrl: reader.result, fileName: file.name });
      } else {
        resolve({ ok: false, error: 'Could not decode the selected image file.' });
      }
    };
    reader.onerror = () => {
      resolve({ ok: false, error: 'Failed reading file from disk.' });
    };
    reader.readAsDataURL(file);
  });
}
