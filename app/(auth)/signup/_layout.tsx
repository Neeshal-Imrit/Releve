import { Stack } from "expo-router";

import { theme } from "@/constants/theme";

export default function SignupLayout() {
  return (
    <Stack
      screenOptions={{
        animation: "slide_from_right",
        contentStyle: { backgroundColor: theme.colors.background },
        headerShown: false
      }}
    />
  );
}
