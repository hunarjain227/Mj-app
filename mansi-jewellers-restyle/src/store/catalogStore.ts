import { create } from 'zustand';
import { collection, doc, onSnapshot, orderBy, query } from '@react-native-firebase/firestore';
import { db } from '@/services/firebase';
import type { AppSettings, Category } from '@/types';

interface CatalogState { categories: Category[]; settings: AppSettings; loaded: boolean }

export const useCatalogStore = create<CatalogState>(() => ({ categories: [], settings: {}, loaded: false }));

/** Live-syncs categories and shop settings. Firestore caches them on-device for offline use. */
export function startCatalogSync(): () => void {
  const u1 = onSnapshot(
    query(collection(db, 'categories'), orderBy('order')),
    (s) => useCatalogStore.setState({
      categories: s.docs.map((d) => ({ ...(d.data() as Omit<Category, 'id'>), id: d.id })),
      loaded: true,
    }),
    (e) => console.warn('categories', e),
  );
  const u2 = onSnapshot(
    doc(db, 'settings', 'app'),
    (s) => useCatalogStore.setState({ settings: (s.data() as AppSettings | undefined) ?? {} }),
    (e) => console.warn('settings', e),
  );
  return () => { u1(); u2(); };
}
