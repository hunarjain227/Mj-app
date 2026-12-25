export type Material = 'gold' | 'silver';
export type Role = 'owner' | 'staff';
export type Lang = 'en' | 'hi';
export type Occasion = 'wedding' | 'engagement' | 'festival' | 'daily';

export interface ProductImage { publicId: string; width: number; height: number }

/** products/{productId}. Use the lower-case productCode as the document id so codes stay unique. */
export interface Product {
  id: string;
  productCode: string;
  name: string;
  category: string;            // categories/{id}
  material: Material;
  description?: string;
  weightGrams?: number;
  size?: string;
  style?: 'traditional' | 'modern';
  occasions?: Occasion[];
  images: ProductImage[];
  videoPublicId?: string;
  isNew: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
  tryOnSupported: boolean;
  createdAt: number;
}

export interface Category { id: string; name: string; nameHi?: string; material: Material; order: number }
export interface Banner { id: string; imagePublicId: string; title?: string; productId?: string; active: boolean; order: number }

/** enquiries/{id} */
export interface Enquiry {
  id?: string;
  userId: string;
  productId?: string;
  productCode?: string;
  message: string;
  channel: 'whatsapp' | 'form' | 'visit';
  createdAt: number;
  status?: 'new' | 'seen' | 'done';   // staff only
}

/** visitRequests/{id} */
export interface VisitRequest {
  id?: string;
  userId: string;
  name: string;
  phone: string;
  preferredDate?: string;
  note?: string;
  createdAt: number;
  status?: 'new' | 'confirmed' | 'done';  // staff only
}

/** notifications/{id}: history of broadcasts. Delivery is done by Cloud Functions. */
export interface NotificationRecord { id: string; title: string; body: string; productId?: string; sentAt: number }

/** admins/{uid}: written only by the setUserRole Cloud Function. */
export interface AdminAccount { uid: string; email: string; role: Role; updatedAt: number; updatedBy: string }

/** settings/app: editable by the owner in the admin panel. */
export interface AppSettings {
  whatsappNumber?: string;
  phone?: string;
  instagramUrl?: string;
  mapsUrl?: string;
  email?: string;
  designOfTheDayId?: string;
}

/** users/{uid}; wishlist/{productId} = { addedAt }, recentlyViewed/{productId} = { viewedAt } */
export interface UserProfile {
  uid: string;
  name?: string;
  phone?: string;
  email?: string;
  language: Lang;
  faceConsent: boolean;
  fcmTokens: string[];
  createdAt: number;
}
