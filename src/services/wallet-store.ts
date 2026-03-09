// import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// interface AppState {
//   walletPublicKey: string | null;
//   isWalletConnected: boolean;
//   isDevnet: boolean;
//   onboardingComplete: boolean;
//   setWallet: (pubkey: string | null, connected: boolean) => void;
//   setOnboarding: (complete: boolean) => void;
//   toggleNetwork: () => void;
// }

// export const useWalletStore = create<AppState>()(
//   persist(
//     (set) => ({
//       walletPublicKey: null,
//       isWalletConnected: false,
//       onboardingComplete: false,
//       isDevnet:false,
//       setWallet: (pubkey, connected) => set({ walletPublicKey: pubkey, isWalletConnected: connected }),
//       setOnboarding: (complete) => set({ onboardingComplete: complete }),
//       toggleNetwork: () => set((state) => ({ isDevnet: !state.isDevnet })),
//     }),
//     {
//       name: 'lendScreen-storage', // AsyncStorage key
//       storage: createJSONStorage(() => AsyncStorage),
//     }
//   )
// );


import { create } from "zustand";

type WalletStore = {
  // network
  isDevnet:        boolean;
  toggleNetwork:   () => void;
  setIsDevnet:     (v: boolean) => void;

  // wallet
  walletPublicKey:   string | null;
  isWalletConnected: boolean;

  // swap shortcut — set from portfolio, read in swap screen
  selectedTokenMint: string | null;
  setSelectedTokenMint: (mint: string | null) => void;
  selectedBankMint: string | null;
  setSelectedBankMint: (mint: string | null) => void;

  // trading preferences
  slippageBps:    number;
  setSlippageBps: (v: number) => void;
  priorityFee:    "normal" | "fast" | "turbo";
  setPriorityFee: (v: "normal" | "fast" | "turbo") => void;
  authToken:      string | null;
  setAuthToken:   (t: string | null) => void;
};

export const useWalletStore = create<WalletStore>()(
  persist(
    (set) => ({
      // network
      isDevnet:      false,
      toggleNetwork: () => set((s) => ({ isDevnet: !s.isDevnet })),
      setIsDevnet:   (v) => set({ isDevnet: v }),

      // wallet
      walletPublicKey:   null,
      isWalletConnected: false,
      authToken:         null,
      setAuthToken:      (t) => set({ authToken: t }),

      // swap shortcut
      selectedTokenMint:    null,
      setSelectedTokenMint: (mint) => set({ selectedTokenMint: mint }),
      selectedBankMint:     null,
      setSelectedBankMint:  (mint: string | null) => set({ selectedBankMint: mint }),

      // trading prefs
      slippageBps:    50,
      setSlippageBps: (v) => set({ slippageBps: v }),
      priorityFee:    "normal",
      setPriorityFee: (v) => set({ priorityFee: v }),
    }),
    {
      name:    "wallet-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);