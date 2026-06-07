import "react-native-gesture-handler";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/context/AuthContext";
import { SignupProvider } from "@/context/SignupContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SignupProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }} />
        </SignupProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
