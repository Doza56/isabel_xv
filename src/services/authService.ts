import {
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  FirebaseNotConfiguredError,
  getFirebaseServices,
  isFirebaseConfigured,
} from '@/firebase/client';

/**
 * Verifica si el usuario autenticado posee privilegios administrativos
 * mediante Custom Claims (`admin: true`) o membresía en la colección `admins/{uid}`.
 */
export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || user.isAnonymous || !isFirebaseConfigured) {
    return false;
  }

  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims?.admin === true) {
      return true;
    }

    const { db } = getFirebaseServices();
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function signInAdmin(email: string, password: string): Promise<User> {
  const { auth } = getFirebaseServices();
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const isAdmin = await checkIsAdmin(credential.user);

  if (!isAdmin) {
    await signOut(auth);
    throw new Error(
      'Esta cuenta no tiene permisos de administrador. Verifica la colección admins/{uid} o los custom claims en Firebase.'
    );
  }

  return credential.user;
}

export async function signOutAdmin(): Promise<void> {
  if (!isFirebaseConfigured) return;
  const { auth } = getFirebaseServices();
  await signOut(auth);
}

/**
 * Asegura una sesión válida (anónima si es invitado) para permitir subidas
 * protegidas por reglas de Firebase Storage y Firestore sin registro previo.
 */
export async function ensureGuestSession(): Promise<User> {
  if (!isFirebaseConfigured) {
    throw new FirebaseNotConfiguredError();
  }
  const { auth } = getFirebaseServices();
  if (auth.currentUser) {
    return auth.currentUser;
  }
  const credential = await signInAnonymously(auth);
  return credential.user;
}

export function subscribeAuthChanges(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  const { auth } = getFirebaseServices();
  return onAuthStateChanged(auth, callback);
}

