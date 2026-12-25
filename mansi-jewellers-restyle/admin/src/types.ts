export type Material = 'gold' | 'silver';
export type Role = 'owner' | 'staff';
export type Occasion = 'wedding' | 'engagement' | 'festival' | 'daily';

export interface ProductImage { publicId: string; width: number; height: number }

export interface Product {
  id: string;
  productCode: string;
  name: string;
  category: string;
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
export interface AppSettings { whatsappNumber?: string; phone?: string; instagramUrl?: string; mapsUrl?: string; email?: string; designOfTheDayId?: string }
export interface AdminAccount { uid: string; email: string; role: Role; updatedAt: number }
