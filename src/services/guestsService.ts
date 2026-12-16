import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/client';
import type { AttendanceStatus, Guest } from '@/types';
import { normalizeGuestName } from '@/utils/formatters';

function buildGuestDocId(fullName: string): string {
  const slug = normalizeGuestName(fullName)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.slice(0, 80) || `invitado-${Date.now()}`;
}

function mapGuestDoc(id: string, data: Record<string, unknown>): Guest {
  const createdAt =
    data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
  const updatedAt =
    data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : createdAt;

  return {
    id,
    fullName: String(data.fullName ?? ''),
    normalizedName: String(data.normalizedName ?? ''),
    attendance: data.attendance === 'no' ? 'no' : 'yes',
    companions: Number(data.companions ?? 0),
    comment: String(data.comment ?? ''),
    createdAt,
    updatedAt,
  };
}

export interface SubmitRsvpInput {
  fullName: string;
  attendance: AttendanceStatus;
  companions: number;
  comment?: string;
}

export async function submitGuestRsvp(input: SubmitRsvpInput): Promise<{ id: string }> {
  const { db } = getFirebaseServices();
  const normalizedName = normalizeGuestName(input.fullName);
  const docId = buildGuestDocId(input.fullName);
  const guestRef = doc(db, 'guests', docId);

  try {
    await setDoc(guestRef, {
      fullName: input.fullName.trim(),
      normalizedName,
      attendance: input.attendance,
      companions: input.attendance === 'yes' ? Math.max(0, Math.floor(input.companions)) : 0,
      comment: (input.comment ?? '').trim(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docId };
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === 'permission-denied') {
      throw new Error(
        `Ya existe una confirmación registrada para "${input.fullName.trim()}". Si necesitas actualizar tus datos, comunícate con la familia.`
      );
    }
    throw error;
  }
}

export function subscribeGuestsAdmin(
  onUpdate: (guests: Guest[]) => void,
  onError?: (error: Error) => void
): () => void {
  const { db } = getFirebaseServices();
  const q = query(collection(db, 'guests'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onUpdate(
        snapshot.docs.map((d) => mapGuestDoc(d.id, d.data() as Record<string, unknown>))
      );
    },
    (err) => onError?.(err)
  );
}

export async function updateGuestAdmin(
  guestId: string,
  updates: Partial<Pick<Guest, 'attendance' | 'companions' | 'comment'>>
): Promise<void> {
  const { db } = getFirebaseServices();
  await updateDoc(doc(db, 'guests', guestId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteGuestAdmin(guestId: string): Promise<void> {
  const { db } = getFirebaseServices();
  await deleteDoc(doc(db, 'guests', guestId));
}

