import { ALLOWED_IMAGE_MIME_TYPES, ALLOWED_VIDEO_MIME_TYPES } from '@/config/eventConfig';
import type { MediaLimits, MediaType } from '@/types';

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp)$/i;
const VIDEO_EXT_REGEX = /\.(mp4|mov)$/i;

export interface MediaValidationResult {
  valid: boolean;
  type?: MediaType;
  mimeType?: string;
  duration?: number;
  error?: string;
}

export function detectMediaType(file: File): { type: MediaType; mimeType: string } | null {
  const mime = file.type.toLowerCase();

  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    return { type: 'image', mimeType: mime === 'image/jpg' ? 'image/jpeg' : mime };
  }
  if ((ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(mime)) {
    return { type: 'video', mimeType: mime };
  }

  // Respaldo por extensión para navegadores móviles que omiten file.type
  if (IMAGE_EXT_REGEX.test(file.name)) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const mapped =
      ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    return { type: 'image', mimeType: mapped };
  }
  if (VIDEO_EXT_REGEX.test(file.name)) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    return {
      type: 'video',
      mimeType: ext === 'mov' ? 'video/quicktime' : 'video/mp4',
    };
  }

  return null;
}

/**
 * Lee únicamente los metadatos de duración de un video sin cargarlo completo en memoria.
 */
export function readVideoDuration(file: File): Promise<number | undefined> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve(undefined);
      return;
    }

    const video = document.createElement('video');
    const objectUrl = URL.createObjectURL(file);
    let settled = false;

    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
      video.removeAttribute('src');
      video.load();
    };

    const timeoutId = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve(undefined);
      }
    }, 5000);

    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timeoutId);
        const duration = Number.isFinite(video.duration) ? video.duration : undefined;
        cleanup();
        resolve(duration);
      }
    };
    video.onerror = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timeoutId);
        cleanup();
        resolve(undefined);
      }
    };

    video.src = objectUrl;
  });
}

export async function validateMediaFile(
  file: File,
  limits: MediaLimits
): Promise<MediaValidationResult> {
  const detected = detectMediaType(file);
  if (!detected) {
    return {
      valid: false,
      error: `"${file.name}" tiene un formato no admitido. Usa JPG, PNG, WEBP, MP4 o MOV.`,
    };
  }

  const maxBytes =
    (detected.type === 'image' ? limits.maxPhotoSizeMB : limits.maxVideoSizeMB) * 1024 * 1024;

  if (file.size <= 0) {
    return {
      valid: false,
      error: `"${file.name}" está vacío o dañado.`,
    };
  }

  if (file.size > maxBytes) {
    const maxMB = detected.type === 'image' ? limits.maxPhotoSizeMB : limits.maxVideoSizeMB;
    return {
      valid: false,
      error: `"${file.name}" supera el límite de ${maxMB} MB.`,
    };
  }

  if (detected.type === 'video') {
    const duration = await readVideoDuration(file);
    if (duration && duration > limits.maxVideoDurationSeconds) {
      return {
        valid: false,
        error: `"${file.name}" dura ${Math.round(duration)}s y el máximo permitido es ${limits.maxVideoDurationSeconds}s.`,
      };
    }
    return {
      valid: true,
      type: 'video',
      mimeType: detected.mimeType,
      duration,
    };
  }

  return {
    valid: true,
    type: 'image',
    mimeType: detected.mimeType,
  };
}

/**
 * Optimiza fotografías grandes en el cliente y opcionalmente genera una miniatura
 * para acelerar la carga en redes móviles. Si el navegador no soporta canvas o la imagen
 * ya es compacta, conserva el archivo original.
 */
export async function optimizeImageForUpload(
  file: File,
  maxDimension = 2048,
  quality = 0.86
): Promise<{ optimizedFile: File; thumbnailBlob: Blob | null }> {
  if (typeof document === 'undefined' || !file.type.startsWith('image/')) {
    return { optimizedFile: file, thumbnailBlob: null };
  }

  try {
    const bitmapUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = bitmapUrl;
    });

    const width = img.naturalWidth;
    const height = img.naturalHeight;

    // Generar miniatura ligera (máx 480px)
    const thumbScale = Math.min(1, 480 / Math.max(width, height));
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = Math.max(1, Math.round(width * thumbScale));
    thumbCanvas.height = Math.max(1, Math.round(height * thumbScale));
    const thumbCtx = thumbCanvas.getContext('2d');
    thumbCtx?.drawImage(img, 0, 0, thumbCanvas.width, thumbCanvas.height);

    const thumbnailBlob = await new Promise<Blob | null>((resolve) =>
      thumbCanvas.toBlob((blob) => resolve(blob), 'image/webp', 0.78)
    );

    // Si la foto original no excede maxDimension y pesa < 2.2 MB, preservar original
    if (Math.max(width, height) <= maxDimension && file.size < 2.2 * 1024 * 1024) {
      URL.revokeObjectURL(bitmapUrl);
      return { optimizedFile: file, thumbnailBlob };
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const mainCanvas = document.createElement('canvas');
    mainCanvas.width = Math.max(1, Math.round(width * scale));
    mainCanvas.height = Math.max(1, Math.round(height * scale));
    const mainCtx = mainCanvas.getContext('2d');
    mainCtx?.drawImage(img, 0, 0, mainCanvas.width, mainCanvas.height);
    URL.revokeObjectURL(bitmapUrl);

    const targetMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const optimizedBlob = await new Promise<Blob | null>((resolve) =>
      mainCanvas.toBlob((blob) => resolve(blob), targetMime, quality)
    );

    if (!optimizedBlob || optimizedBlob.size >= file.size) {
      return { optimizedFile: file, thumbnailBlob };
    }

    const optimizedFile = new File([optimizedBlob], file.name, {
      type: targetMime,
      lastModified: Date.now(),
    });
    return { optimizedFile, thumbnailBlob };
  } catch {
    return { optimizedFile: file, thumbnailBlob: null };
  }
}
