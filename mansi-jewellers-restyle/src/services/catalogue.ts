import { collection, limit, orderBy, query, where } from '@react-native-firebase/firestore';
import { db } from './firebase';

const products = () => collection(db, 'products');

export const queries = {
  newArrivals: () => query(products(), where('isNew', '==', true), orderBy('createdAt', 'desc'), limit(10)),
  featured: () => query(products(), where('isFeatured', '==', true), orderBy('createdAt', 'desc'), limit(10)),
  bridal: () => query(products(), where('category', '==', 'gold-bridal'), orderBy('createdAt', 'desc'), limit(10)),
  everyday: () => query(products(), where('occasions', 'array-contains', 'daily'), limit(10)),
  byCategory: (id: string) => query(products(), where('category', '==', id), orderBy('createdAt', 'desc')),
  byMaterial: (m: 'gold' | 'silver') => query(products(), where('material', '==', m), orderBy('createdAt', 'desc')),
  similar: (categoryId: string) => query(products(), where('category', '==', categoryId), orderBy('createdAt', 'desc'), limit(9)),
  banners: () => query(collection(db, 'banners'), where('active', '==', true)),
};
