import { addDoc, collection, deleteDoc, doc, setDoc } from '@react-native-firebase/firestore';
import { db } from './firebase';
import type { Enquiry } from '@/types';

export async function setWishlisted(uid: string, productId: string, on: boolean) {
  const ref = doc(db, 'users', uid, 'wishlist', productId);
  if (on) await setDoc(ref, { addedAt: Date.now() });
  else await deleteDoc(ref);
}

/** Best-effort: never blocks the screen if it fails. */
export function markViewed(uid: string, productId: string) {
  setDoc(doc(db, 'users', uid, 'recentlyViewed', productId), { viewedAt: Date.now() }).catch(() => undefined);
}

export async function logEnquiry(e: Omit<Enquiry, 'id' | 'status'>) {
  // Firestore rejects undefined values.
  const data: Record<string, unknown> = { ...e };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  await addDoc(collection(db, 'enquiries'), data);
}
