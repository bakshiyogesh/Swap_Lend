import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  walletPublicKey: string | null;
  isWalletConnected: boolean;
  isDevnet: boolean;
  onboardingComplete: boolean;
  setWallet: (pubkey: string | null, connected: boolean) => void;
  setOnboarding: (complete: boolean) => void;
  toggleNetwork: () => void;
}

export const useWalletStore = create<AppState>()(
  persist(
    (set) => ({
      walletPublicKey: null,
      isWalletConnected: false,
      onboardingComplete: false,
      isDevnet:false,
      setWallet: (pubkey, connected) => set({ walletPublicKey: pubkey, isWalletConnected: connected }),
      setOnboarding: (complete) => set({ onboardingComplete: complete }),
      toggleNetwork: () => set((state) => ({ isDevnet: !state.isDevnet })),
    }),
    {
      name: 'lendScreen-storage', // AsyncStorage key
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

