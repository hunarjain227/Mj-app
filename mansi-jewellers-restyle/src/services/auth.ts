import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signOut,
  updateProfile,
  type ConfirmationResult,
  type User,
} from '@react-native-firebase/auth';
import { doc, getDoc, setDoc } from '@react-native-firebase/firestore';
import i18n from '@/i18n';
import { firebaseAuth, db } from './firebase';
import { useAuthStore } from '@/store/authStore';
import type { UserProfile, Lang } from '@/types';

let pendingConfirmation: ConfirmationResult | null = null;

export async function sendOtp(nationalNumber: string): Promise<void> {
  pendingConfirmation = await signInWithPhoneNumber(firebaseAuth, `+91${nationalNumber}`);
}

export async function confirmOtp(code: string): Promise<void> {
  if (!pendingConfirmation) throw { code: 'auth/session-expired' };
  await pendingConfirmation.confirm(code);
  pendingConfirmation = null;
}

export async function loginWithEmail(email: string, password: string) {
  await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
}

function newProfile(user: User, name?: string): UserProfile {
  const profile: UserProfile = {
    uid: user.uid,
    language: (i18n.language === 'hi' ? 'hi' : 'en') as Lang,
    faceConsent: false,
    fcmTokens: [],
    createdAt: Date.now(),
  };
  const finalName = name ?? user.displayName ?? undefined;
  if (finalName) profile.name = finalName;
  if (user.phoneNumber) profile.phone = user.phoneNumber;
  if (user.email) profile.email = user.email;
  return profile; // no undefined values: Firestore rejects them
}

const profileRef = (uid: string) => doc(db, 'users', uid);

export async function registerWithEmail(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
  const clean = name.trim();
  await updateProfile(cred.user, { displayName: clean });
  const ref = profileRef(cred.user.uid);
  const existing = (await getDoc(ref)).data() as UserProfile | undefined;
  if (existing) {
    await setDoc(ref, { name: clean }, { merge: true });
  } else {
    await setDoc(ref, newProfile(cred.user, clean));
  }
  const saved = (await getDoc(ref)).data() as UserProfile | undefined;
  if (saved) useAuthStore.getState().setProfile(saved);
  sendEmailVerification(cred.user).catch(() => undefined);
}

export async function sendReset(email: string) {
  await sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function logout() {
  await signOut(firebaseAuth);
}

/** Reads users/{uid}; creates it on first login. */
export async function loadProfile(user: User): Promise<UserProfile> {
  const ref = profileRef(user.uid);
  const existing = (await getDoc(ref)).data() as UserProfile | undefined;
  if (existing) return existing;
  const profile = newProfile(user);
  await setDoc(ref, profile);
  return profile;
}

export async function updateProfileFields(uid: string, fields: Partial<UserProfile>) {
  await setDoc(profileRef(uid), fields, { merge: true });
}
