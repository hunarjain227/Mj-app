import { create } from 'zustand';
import type { User } from '@react-native-firebase/auth';
import type { UserProfile } from '@/types';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  initializing: boolean;
  onboarded: boolean | null; // null = not loaded yet
  setUser: (u: User | null) => void;
  setProfile: (p: UserProfile | null) => void;
  setInitializing: (v: boolean) => void;
  setOnboarded: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  initializing: true,
  onboarded: null,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setInitializing: (initializing) => set({ initializing }),
  setOnboarded: (onboarded) => set({ onboarded }),
}));
