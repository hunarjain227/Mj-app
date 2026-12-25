import { APP_CONFIG } from '@/constants/config';

const base = () => `https://res.cloudinary.com/${APP_CONFIG.cloudinaryCloudName}/image/upload`;

/** Optimised delivery: automatic format and quality keep downloads small on mobile data. */
export function cldImage(publicId: string, o: { w: number; h?: number } = { w: 400 }): string {
  const size = o.h ? `c_fill,w_${o.w},h_${o.h}` : `c_limit,w_${o.w}`;
  return `${base()}/${size},q_auto,f_auto/${publicId}`;
}

/** JPEG link used when sharing, because WhatsApp previews JPEG most reliably. */
export const cldShareUrl = (publicId: string) => `${base()}/c_limit,w_1200,q_auto,f_jpg/${publicId}`;
