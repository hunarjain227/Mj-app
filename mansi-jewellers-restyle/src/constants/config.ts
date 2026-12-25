export const APP_CONFIG = {
  brandName: 'Mansi Jewellers',
  established: 2004,
  location: 'Paloda, Rajasthan, India',
  instagramUrl: 'https://instagram.com/mansi.jewellers_',
  cloudinaryCloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '',
  functionsRegion: process.env.EXPO_PUBLIC_FUNCTIONS_REGION ?? 'asia-south1',
} as const;
// WhatsApp, phone and Maps details are NOT hard-coded: they are read from
// Firestore document settings/app so the owner can change them in the admin panel.
