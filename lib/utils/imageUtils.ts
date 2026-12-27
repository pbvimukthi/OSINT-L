export const ACCEPTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const MAX_IMAGE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateProfileImageFile(file: File): ImageValidationResult {
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  const hasValidMime = ACCEPTED_IMAGE_MIME_TYPES.includes(
    mime as (typeof ACCEPTED_IMAGE_MIME_TYPES)[number],
  );
  const hasValidExt = ACCEPTED_IMAGE_EXTENSIONS.some((ext) => name.endsWith(ext));

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Unsupported file type. Please upload a JPG, JPEG, PNG, or WebP image.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected image file is empty.',
    };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image is too large. Maximum supported file size is 10 MB.',
    };
  }

  return { valid: true };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode image as a data URL.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image data.'));
    reader.readAsDataURL(blob);
  });
}

const DATA_URL_REGEX = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i;

export function isValidImageDataUrl(value: string): boolean {
  return DATA_URL_REGEX.test(value.trim());
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const trimmed = dataUrl.trim();
  const match = DATA_URL_REGEX.exec(trimmed);
  if (!match) {
    throw new Error('Invalid or unsupported image data URL.');
  }

  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const base64 = match[2].replace(/\s+/g, '');
  const binaryStr = atob(base64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

/**
 * Converts any supported image Blob (JPG, JPEG, PNG, WebP) into a JPEG data URL
 * suitable for jsPDF 2.5.1's `doc.addImage(imgData, 'JPEG', leftX, yLeft, 30, 30)`.
 *
 * - If the source is already JPEG, returns its base64 data URL directly.
 * - For PNG/WebP, draws onto an offscreen canvas with a white background so
 *   transparent areas render cleanly instead of turning black in JPEG.
 */
export async function blobToJpegDataUrl(blob: Blob): Promise<string> {
  const mime = (blob.type || '').toLowerCase();
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return blobToDataUrl(blob);
  }

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return blobToDataUrl(blob);
  }

  const dataUrl = await blobToDataUrl(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 300;
        canvas.height = img.naturalHeight || img.height || 300;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to convert image to JPEG.'));
      }
    };
    img.onerror = () => reject(new Error('Unable to decode profile photo for PDF generation.'));
    img.src = dataUrl;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
