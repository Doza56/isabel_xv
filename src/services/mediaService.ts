import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  getFirebaseServices,
  isCloudinaryConfigured,
  isFirebaseConfigured,
  isFirebaseStorageEnabled,
} from '@/firebase/client';
import { ensureGuestSession } from '@/services/authService';
import { uploadToCloudinary } from '@/services/cloudinaryService';
import type { MediaItem, MediaType, ModerationStatus } from '@/types';
import { optimizeImageForUpload } from '@/utils/mediaValidation';

function mapMediaDoc(id: string, data: Record<string, unknown>): MediaItem {
  const createdAt =
    data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
  const approvedAt =
    data.approvedAt instanceof Timestamp ? data.approvedAt.toDate() : null;

  return {
    id,
    guestName: String(data.guestName ?? ''),
    description: String(data.description ?? ''),
    type: data.type === 'video' ? 'video' : 'image',
    storageProvider:
      data.storageProvider === 'cloudinary' ? 'cloudinary' : 'firebase',
    storagePath: String(data.storagePath ?? ''),
    thumbnailPath: data.thumbnailPath ? String(data.thumbnailPath) : undefined,
    downloadUrl: data.downloadUrl ? String(data.downloadUrl) : undefined,
    thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : undefined,
    mimeType: String(data.mimeType ?? ''),
    size: Number(data.size ?? 0),
    duration: typeof data.duration === 'number' ? data.duration : undefined,
    status: (data.status as ModerationStatus) ?? 'pending',
    createdAt,
    approvedAt,
    uploadedBy: String(data.uploadedBy ?? ''),
  };
}

export async function resolveMediaUrl(storagePath: string): Promise<string> {
  if (!storagePath || !isFirebaseConfigured) return '';
  if (storagePath.startsWith('https://') || storagePath.startsWith('cloudinary/')) {
    return storagePath.startsWith('https://') ? storagePath : '';
  }
  const { storage } = getFirebaseServices();
  return getDownloadURL(ref(storage, storagePath));
}

export interface UploadMediaInput {
  guestName: string;
  description: string;
  file: File;
  type: MediaType;
  mimeType: string;
  duration?: number;
  onProgress?: (percent: number) => void;
}

/**
 * Sube un archivo multimedia de un invitado utilizando Cloudinary (capa gratuita sin tarjeta)
 * cuando está configurado, o Firebase Storage si fue habilitado.
 * Siempre crea el registro en Firestore en estado privado `pending`.
 */
export async function uploadGuestMedia(input: UploadMediaInput): Promise<string> {
  const { db, storage } = getFirebaseServices();
  const user = await ensureGuestSession();

  const mediaRef = doc(collection(db, 'media'));
  const mediaId = mediaRef.id;

  if (isCloudinaryConfigured) {
    let fileToUpload = input.file;
    if (input.type === 'image') {
      const { optimizedFile } = await optimizeImageForUpload(input.file);
      fileToUpload = optimizedFile;
    }

    const uploaded = await uploadToCloudinary(
      fileToUpload,
      input.type,
      `isabel-xv/pending/${mediaId}`,
      input.onProgress
    );

    await setDoc(mediaRef, {
      guestName: input.guestName.trim(),
      description: input.description.trim(),
      type: input.type,
      storageProvider: 'cloudinary',
      storagePath: `cloudinary/${uploaded.publicId}`,
      thumbnailPath: '',
      downloadUrl: uploaded.secureUrl,
      thumbnailUrl: uploaded.thumbnailUrl,
      mimeType: fileToUpload.type || input.mimeType,
      size: fileToUpload.size,
      duration:
        typeof input.duration === 'number'
          ? Math.round(input.duration)
          : uploaded.duration
            ? Math.round(uploaded.duration)
            : null,
      status: 'pending',
      createdAt: serverTimestamp(),
      approvedAt: null,
      uploadedBy: user.uid,
    });

    return mediaId;
  }

  if (!isFirebaseStorageEnabled) {
    throw new Error(
      'El almacenamiento multimedia aún no está configurado. Agrega Cloudinary gratis en .env.local (VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET).'
    );
  }

  let fileToUpload = input.file;
  let thumbnailPath = '';

  if (input.type === 'image') {
    const { optimizedFile, thumbnailBlob } = await optimizeImageForUpload(input.file);
    fileToUpload = optimizedFile;

    if (thumbnailBlob) {
      thumbnailPath = `media/pending/${mediaId}/thumb.webp`;
      const thumbRef = ref(storage, thumbnailPath);
      await uploadBytesResumable(thumbRef, thumbnailBlob, {
        contentType: 'image/webp',
        customMetadata: {
          uploadedBy: user.uid,
        },
      });
    }
  }

  const cleanFileName = fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'recuerdo';
  const storagePath = `media/pending/${mediaId}/${cleanFileName}`;
  const mainRef = ref(storage, storagePath);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(mainRef, fileToUpload, {
      contentType: fileToUpload.type || input.mimeType,
      customMetadata: {
        uploadedBy: user.uid,
      },
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          input.onProgress?.(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        }
      },
      reject,
      () => resolve()
    );
  });

  await setDoc(mediaRef, {
    guestName: input.guestName.trim(),
    description: input.description.trim(),
    type: input.type,
    storageProvider: 'firebase',
    storagePath,
    thumbnailPath,
    downloadUrl: '',
    thumbnailUrl: '',
    mimeType: fileToUpload.type || input.mimeType,
    size: fileToUpload.size,
    duration: typeof input.duration === 'number' ? Math.round(input.duration) : null,
    status: 'pending',
    createdAt: serverTimestamp(),
    approvedAt: null,
    uploadedBy: user.uid,
  });

  return mediaId;
}

export function subscribeApprovedMedia(
  maxItems: number,
  onUpdate: (items: MediaItem[]) => void,
  onError?: (error: Error) => void
): () => void {
  if (!isFirebaseConfigured) {
    onUpdate([]);
    return () => {};
  }

  let active = true;
  let currentUnsub: () => void = () => {};

  const sortAndTrim = (docs: MediaItem[]) =>
    docs
      .sort(
        (a, b) =>
          (b.approvedAt ?? b.createdAt).getTime() -
          (a.approvedAt ?? a.createdAt).getTime()
      )
      .slice(0, maxItems);

  try {
    const { db } = getFirebaseServices();
    const indexedQuery = query(
      collection(db, 'media'),
      where('status', '==', 'approved'),
      orderBy('approvedAt', 'desc'),
      limit(maxItems)
    );

    const subscribeFallback = () => {
      if (!active) return;
      const simpleQuery = query(
        collection(db, 'media'),
        where('status', '==', 'approved')
      );
      currentUnsub = onSnapshot(
        simpleQuery,
        (snapshot) => {
          const mapped = snapshot.docs.map((d) =>
            mapMediaDoc(d.id, d.data() as Record<string, unknown>)
          );
          onUpdate(sortAndTrim(mapped));
        },
        (err) => onError?.(err)
      );
    };

    currentUnsub = onSnapshot(
      indexedQuery,
      (snapshot) => {
        onUpdate(
          snapshot.docs.map((d) => mapMediaDoc(d.id, d.data() as Record<string, unknown>))
        );
      },
      (err) => {
        const code = (err as { code?: string })?.code;
        if (code === 'failed-precondition' || err.message.includes('index')) {
          currentUnsub();
          subscribeFallback();
          return;
        }
        onError?.(err);
      }
    );

    return () => {
      active = false;
      currentUnsub();
    };
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error('Error cargando álbum'));
    return () => {};
  }
}

export function subscribeAllMediaAdmin(
  onUpdate: (items: MediaItem[]) => void,
  onError?: (error: Error) => void
): () => void {
  const { db } = getFirebaseServices();
  const q = query(collection(db, 'media'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onUpdate(
        snapshot.docs.map((d) => mapMediaDoc(d.id, d.data() as Record<string, unknown>))
      );
    },
    (err) => onError?.(err)
  );
}

export async function moderateMediaAdmin(
  mediaId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const { db } = getFirebaseServices();
  await updateDoc(doc(db, 'media', mediaId), {
    status,
    approvedAt: status === 'approved' ? serverTimestamp() : null,
  });
}

export async function bulkModerateMediaAdmin(
  mediaIds: string[],
  status: 'approved' | 'rejected'
): Promise<void> {
  const { db } = getFirebaseServices();
  const batch = writeBatch(db);
  for (const id of mediaIds) {
    batch.update(doc(db, 'media', id), {
      status,
      approvedAt: status === 'approved' ? serverTimestamp() : null,
    });
  }
  await batch.commit();
}

export async function deleteMediaAdmin(item: MediaItem): Promise<void> {
  const { db, storage } = getFirebaseServices();

  if (
    item.storageProvider !== 'cloudinary' &&
    item.storagePath &&
    !item.storagePath.startsWith('cloudinary/')
  ) {
    try {
      await deleteObject(ref(storage, item.storagePath));
    } catch {
      // Continuar si el archivo ya fue eliminado en Storage
    }
  }

  if (item.thumbnailPath) {
    try {
      await deleteObject(ref(storage, item.thumbnailPath));
    } catch {
      // Ignorar si no existe miniatura
    }
  }

  await deleteDoc(doc(db, 'media', item.id));
}
