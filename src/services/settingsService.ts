import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { DEFAULT_EVENT_SETTINGS } from '@/config/eventConfig';
import {
  getFirebaseServices,
  isCloudinaryConfigured,
  isFirebaseConfigured,
  isFirebaseStorageEnabled,
} from '@/firebase/client';
import { uploadToCloudinary } from '@/services/cloudinaryService';
import type { EventSettings } from '@/types';

const SETTINGS_DOC_ID = 'event';

function mergeSettings(raw: Record<string, unknown> | undefined): EventSettings {
  if (!raw) return DEFAULT_EVENT_SETTINGS;

  const updatedAtRaw = raw.updatedAt;
  const updatedAt =
    updatedAtRaw instanceof Timestamp ? updatedAtRaw.toDate() : undefined;

  return {
    ...DEFAULT_EVENT_SETTINGS,
    ...raw,
    mediaLimits: {
      ...DEFAULT_EVENT_SETTINGS.mediaLimits,
      ...((raw.mediaLimits as Record<string, unknown>) || {}),
    },
    musicSettings: {
      ...DEFAULT_EVENT_SETTINGS.musicSettings,
      ...((raw.musicSettings as Record<string, unknown>) || {}),
      audioUrl:
        typeof (raw.musicSettings as Record<string, unknown> | undefined)?.audioUrl === 'string' &&
        String((raw.musicSettings as Record<string, unknown>).audioUrl).trim() !== ''
          ? String((raw.musicSettings as Record<string, unknown>).audioUrl).trim()
          : DEFAULT_EVENT_SETTINGS.musicSettings.audioUrl,
    },
    personalPhotos: Array.isArray(raw.personalPhotos)
      ? raw.personalPhotos
      : DEFAULT_EVENT_SETTINGS.personalPhotos,
    updatedAt,
  };
}

export async function fetchEventSettings(): Promise<EventSettings> {
  if (!isFirebaseConfigured) return DEFAULT_EVENT_SETTINGS;
  const { db } = getFirebaseServices();
  const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC_ID));
  return mergeSettings(snap.exists() ? snap.data() : undefined);
}

export function subscribeEventSettings(
  onUpdate: (settings: EventSettings) => void,
  onError?: (error: Error) => void
): () => void {
  if (!isFirebaseConfigured) {
    onUpdate(DEFAULT_EVENT_SETTINGS);
    return () => { };
  }

  try {
    const { db } = getFirebaseServices();
    return onSnapshot(
      doc(db, 'settings', SETTINGS_DOC_ID),
      (snap) => {
        onUpdate(mergeSettings(snap.exists() ? snap.data() : undefined));
      },
      (err) => {
        onError?.(err);
      }
    );
  } catch (err) {
    onUpdate(DEFAULT_EVENT_SETTINGS);
    onError?.(err instanceof Error ? err : new Error('Error leyendo configuración'));
    return () => { };
  }
}

export async function saveEventSettings(
  settings: Partial<EventSettings>
): Promise<void> {
  const { db } = getFirebaseServices();
  await setDoc(
    doc(db, 'settings', SETTINGS_DOC_ID),
    {
      ...settings,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function uploadPublicAsset(
  folder: 'personal-gallery' | 'music' | 'reference',
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; storagePath: string }> {
  if (isCloudinaryConfigured) {
    const resourceType = folder === 'music' ? 'video' : 'image';
    const result = await uploadToCloudinary(
      file,
      resourceType,
      `isabel-xv/public-assets/${folder}`,
      onProgress
    );
    return {
      url: result.secureUrl,
      storagePath: `cloudinary/${result.publicId}`,
    };
  }

  if (!isFirebaseStorageEnabled) {
    throw new Error(
      'Configura Cloudinary gratis en .env.local para subir imágenes o música desde el panel administrativo.'
    );
  }

  const { storage } = getFirebaseServices();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `public-assets/${folder}/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, storagePath);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });
    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0) {
          onProgress?.(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      reject,
      () => resolve()
    );
  });

  const url = await getDownloadURL(storageRef);
  return { url, storagePath };
}

export async function deletePublicAsset(storagePath?: string): Promise<void> {
  if (
    !storagePath ||
    !isFirebaseConfigured ||
    !isFirebaseStorageEnabled ||
    storagePath.startsWith('cloudinary/')
  ) {
    return;
  }
  const { storage } = getFirebaseServices();
  await deleteObject(ref(storage, storagePath));
}
