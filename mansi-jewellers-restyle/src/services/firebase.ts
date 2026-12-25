import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';
import { getFunctions } from '@react-native-firebase/functions';
import { getMessaging } from '@react-native-firebase/messaging';
import { APP_CONFIG } from '@/constants/config';

// Native config comes from google-services.json / GoogleService-Info.plist.
const app = getApp();

export const firebaseAuth = getAuth(app);
export const db = getFirestore(app);
export const functionsClient = getFunctions(app, APP_CONFIG.functionsRegion);
export const fcm = getMessaging(app);
export const firebaseAppName = app.name;
