// app/_layout.tsx
// root layout - wraps entire app with providers
import "../polyfill";
import "../global.css"
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from 'react-native-toast-message';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* stack navigator at root level */}
      <Stack screenOptions={{ headerShown: false }}>
        {/* (tabs) is a group - renders the tab navigator */}
        <Stack.Screen name="(tabs)" />
        {/* token detail screen stacks on top of tabs */}
        {/* <Stack.Screen name="token/[mint]" /> */}
      </Stack>
      <Toast />
    </SafeAreaProvider>
  );
}
