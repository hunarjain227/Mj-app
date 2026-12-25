import { create } from 'zustand';
import { collection, onSnapshot } from '@react-native-firebase/firestore';
import { db } from '@/services/firebase';

interface UserDataState { wishlist: Set<string>; wishlistLoaded: boolean }

export const useUserDataStore = create<UserDataState>(() => ({ wishlist: new Set(), wishlistLoaded: false }));

/** Live-syncs the signed-in customer's wishlist. */
export function startUserSync(uid: string): () => void {
  const unsub = onSnapshot(
    collection(db, 'users', uid, 'wishlist'),
    (s) => useUserDataStore.setState({ wishlist: new Set(s.docs.map((d) => d.id)), wishlistLoaded: true }),
    (e) => console.warn('wishlist', e),
  );
  return () => { unsub(); useUserDataStore.setState({ wishlist: new Set(), wishlistLoaded: false }); };
}
