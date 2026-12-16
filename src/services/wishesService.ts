import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from '@/firebase/client';
import type { ModerationStatus, Wish } from '@/types';

function mapWishDoc(id: string, data: Record<string, unknown>): Wish {
  const createdAt =
    data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
  const approvedAt =
    data.approvedAt instanceof Timestamp ? data.approvedAt.toDate() : null;

  return {
    id,
    guestName: String(data.guestName ?? ''),
    message: String(data.message ?? ''),
    status: (data.status as ModerationStatus) ?? 'pending',
    createdAt,
    approvedAt,
  };
}

export async function submitWish(guestName: string, message: string): Promise<string> {
  const { db } = getFirebaseServices();
  const docRef = await addDoc(collection(db, 'wishes'), {
    guestName: guestName.trim(),
    message: message.trim(),
    status: 'pending',
    createdAt: serverTimestamp(),
    approvedAt: null,
  });
  return docRef.id;
}

export function subscribeApprovedWishes(
  onUpdate: (wishes: Wish[]) => void,
  onError?: (error: Error) => void
): () => void {
  if (!isFirebaseConfigured) {
    onUpdate([]);
    return () => { };
  }

  let active = true;
  let currentUnsub: () => void = () => {};

  try {
    const { db } = getFirebaseServices();
    const indexedQuery = query(
      collection(db, 'wishes'),
      where('status', '==', 'approved'),
      orderBy('approvedAt', 'desc')
    );

    const subscribeFallback = () => {
      if (!active) return;
      const simpleQuery = query(
        collection(db, 'wishes'),
        where('status', '==', 'approved')
      );
      currentUnsub = onSnapshot(
        simpleQuery,
        (snapshot) => {
          const mapped = snapshot.docs
            .map((d) => mapWishDoc(d.id, d.data() as Record<string, unknown>))
            .sort(
              (a, b) =>
                (b.approvedAt ?? b.createdAt).getTime() -
                (a.approvedAt ?? a.createdAt).getTime()
            );
          onUpdate(mapped);
        },
        (err) => onError?.(err)
      );
    };

    currentUnsub = onSnapshot(
      indexedQuery,
      (snapshot) => {
        onUpdate(
          snapshot.docs.map((d) => mapWishDoc(d.id, d.data() as Record<string, unknown>))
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
    onError?.(err instanceof Error ? err : new Error('Error cargando deseos'));
    return () => { };
  }
}

export function subscribeAllWishesAdmin(
  onUpdate: (wishes: Wish[]) => void,
  onError?: (error: Error) => void
): () => void {
  const { db } = getFirebaseServices();
  const q = query(collection(db, 'wishes'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onUpdate(
        snapshot.docs.map((d) => mapWishDoc(d.id, d.data() as Record<string, unknown>))
      );
    },
    (err) => onError?.(err)
  );
}

export async function moderateWishAdmin(
  wishId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const { db } = getFirebaseServices();
  await updateDoc(doc(db, 'wishes', wishId), {
    status,
    approvedAt: status === 'approved' ? serverTimestamp() : null,
  });
}

export async function deleteWishAdmin(wishId: string): Promise<void> {
  const { db } = getFirebaseServices();
  await deleteDoc(doc(db, 'wishes', wishId));
}

