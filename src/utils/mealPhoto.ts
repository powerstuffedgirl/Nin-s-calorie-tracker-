export interface MealPhotoPayload {
  mimeType: string;
  data: string; // raw base64 without data: prefix
}

export interface PreparedMealPhoto extends MealPhotoPayload {
  previewDataUrl: string;
  fileName: string;
}

export const ALLOWED_MEAL_PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
] as const;

// Base64 string ceiling (~4.5 MB decoded image)
export const MAX_MEAL_PHOTO_BASE64_LENGTH = 6 * 1024 * 1024;
export const MAX_RAW_MEAL_PHOTO_FILE_BYTES = 15 * 1024 * 1024;

export function isAllowedMealPhotoMimeType(mimeType: string): boolean {
  const normalized = mimeType.trim().toLowerCase();
  return (ALLOWED_MEAL_PHOTO_MIME_TYPES as readonly string[]).includes(normalized);
}

export function stripDataUrlPrefix(dataUrlOrBase64: string): {
  mimeType: string | null;
  data: string;
} {
  const trimmed = dataUrlOrBase64.trim();
  const match = /^data:([^;,]+);base64,(.+)$/i.exec(trimmed);
  if (match) {
    return {
      mimeType: match[1].trim().toLowerCase(),
      data: match[2].replace(/\s+/g, ''),
    };
  }
  return {
    mimeType: null,
    data: trimmed.replace(/\s+/g, ''),
  };
}

export function validateMealEstimateInput(options: {
  query?: string;
  image?: MealPhotoPayload | null;
}): {
  valid: boolean;
  error?: string;
  normalizedQuery: string;
  normalizedImage: MealPhotoPayload | null;
} {
  const normalizedQuery = typeof options.query === 'string' ? options.query.trim() : '';

  if (normalizedQuery.length > 400) {
    return {
      valid: false,
      error: 'Please keep your meal description under 400 characters.',
      normalizedQuery,
      normalizedImage: null,
    };
  }

  let normalizedImage: MealPhotoPayload | null = null;
  if (options.image) {
    const rawMime = typeof options.image.mimeType === 'string' ? options.image.mimeType : '';
    const stripped = stripDataUrlPrefix(
      typeof options.image.data === 'string' ? options.image.data : ''
    );
    const mimeType = (rawMime || stripped.mimeType || '').trim().toLowerCase();
    const data = stripped.data;

    if (!isAllowedMealPhotoMimeType(mimeType)) {
      return {
        valid: false,
        error: 'Please upload a JPG, PNG, or WebP meal photo.',
        normalizedQuery,
        normalizedImage: null,
      };
    }

    if (!data || data.length < 16) {
      return {
        valid: false,
        error: 'That photo appears empty. Please choose another meal photo.',
        normalizedQuery,
        normalizedImage: null,
      };
    }

    if (data.length > MAX_MEAL_PHOTO_BASE64_LENGTH) {
      return {
        valid: false,
        error: 'That photo is too large. Please try a smaller image.',
        normalizedQuery,
        normalizedImage: null,
      };
    }

    normalizedImage = { mimeType, data };
  }

  if (!normalizedImage && normalizedQuery.length < 2) {
    return {
      valid: false,
      error: 'Type a meal description or add a meal photo to calculate calories.',
      normalizedQuery,
      normalizedImage: null,
    };
  }

  return {
    valid: true,
    normalizedQuery,
    normalizedImage,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

function compressDataUrl(
  dataUrl: string,
  maxDimension = 1280,
  quality = 0.84
): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const { width, height } = img;
        if (!width || !height) {
          reject(new Error('Invalid image dimensions.'));
          return;
        }
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve({ dataUrl: compressed, mimeType: 'image/jpeg' });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Could not decode that image file.'));
    img.src = dataUrl;
  });
}

/**
 * Reads and downscales a user-selected meal photo into a lightweight JPEG base64 payload
 * ready for AI vision calorie & macro analysis.
 */
export async function prepareMealPhotoFile(file: File): Promise<PreparedMealPhoto> {
  if (!file.type || !file.type.toLowerCase().startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > MAX_RAW_MEAL_PHOTO_FILE_BYTES) {
    throw new Error('Please choose an image smaller than 15 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  let finalDataUrl = rawDataUrl;
  let finalMimeType = file.type.toLowerCase();

  try {
    const compressed = await compressDataUrl(rawDataUrl);
    finalDataUrl = compressed.dataUrl;
    finalMimeType = compressed.mimeType;
  } catch {
    // Fallback to raw image if browser cannot decode into canvas (e.g., HEIC on some platforms)
    const strippedRaw = stripDataUrlPrefix(rawDataUrl);
    finalMimeType = strippedRaw.mimeType || finalMimeType;
  }

  const { data } = stripDataUrlPrefix(finalDataUrl);
  const check = validateMealEstimateInput({
    image: { mimeType: finalMimeType, data },
  });
  if (!check.valid || !check.normalizedImage) {
    throw new Error(check.error ?? 'Unable to use this photo. Please try another image.');
  }

  return {
    mimeType: check.normalizedImage.mimeType,
    data: check.normalizedImage.data,
    previewDataUrl: finalDataUrl,
    fileName: file.name || 'Meal photo',
  };
}
