import { cloudinaryConfig, isCloudinaryConfigured } from '@/firebase/client';

export interface CloudinaryUploadResult {
  secureUrl: string;
  thumbnailUrl: string;
  publicId: string;
  bytes: number;
  duration?: number;
}

/**
 * Construye una URL optimizada de Cloudinary para miniaturas rápidas en móvil.
 */
export function buildCloudinaryThumbnailUrl(
  secureUrl: string,
  resourceType: 'image' | 'video'
): string {
  if (!secureUrl.includes('/upload/')) return secureUrl;

  if (resourceType === 'video') {
    const transformed = secureUrl.replace('/upload/', '/upload/so_0,f_jpg,q_auto,w_640/');
    return transformed.replace(/\.(mp4|mov|webm)$/i, '.jpg');
  }

  return secureUrl.replace('/upload/', '/upload/f_auto,q_auto,w_720/');
}

/**
 * Sube un archivo directamente a Cloudinary usando un Upload Preset Unsigned
 * (no expone secretos en el frontend y funciona en la capa gratuita sin tarjeta).
 */
export function uploadToCloudinary(
  file: File,
  resourceType: 'image' | 'video',
  folder: string,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured) {
    return Promise.reject(
      new Error(
        'Falta configurar Cloudinary (VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET) en .env.local.'
      )
    );
  }

  return new Promise((resolve, reject) => {
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      cloudinaryConfig.cloudName
    )}/${resourceType}/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', cloudinaryConfig.uploadPreset);
    formData.append('folder', folder);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as {
            secure_url?: string;
            public_id?: string;
            bytes?: number;
            duration?: number;
          };
          if (!data.secure_url || !data.public_id) {
            reject(new Error('Respuesta incompleta de Cloudinary.'));
            return;
          }
          resolve({
            secureUrl: data.secure_url,
            thumbnailUrl: buildCloudinaryThumbnailUrl(data.secure_url, resourceType),
            publicId: data.public_id,
            bytes: typeof data.bytes === 'number' ? data.bytes : file.size,
            duration: typeof data.duration === 'number' ? data.duration : undefined,
          });
        } catch {
          reject(new Error('No se pudo interpretar la respuesta de Cloudinary.'));
        }
      } else {
        let message = 'Error al subir el archivo a Cloudinary.';
        try {
          const errBody = JSON.parse(xhr.responseText) as {
            error?: { message?: string };
          };
          if (errBody.error?.message) {
            message = `Cloudinary: ${errBody.error.message}`;
          }
        } catch {
          // Mantener mensaje genérico
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Error de red al conectar con Cloudinary.'));
    };

    xhr.send(formData);
  });
}
