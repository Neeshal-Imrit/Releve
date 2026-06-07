import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { AuthScaffold, Button, InlineError } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";

export default function AuthGatewayScreen() {
  const router = useRouter();
  const { isConfigured } = useAuth();

  return (
    <AuthScaffold
      eyebrow="Private membership"
      title="Rélévé"
      subtitle="A refined introduction to your next connection. Verify once, move with confidence."
      footer={
        <View style={styles.footerActions}>
          <Button onPress={() => router.push("/signin")}>Sign In</Button>
          <Button onPress={() => router.push("/signup/phone")} variant="secondary">
            Create Account
          </Button>
        </View>
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Minimal. Verified. Intentional.</Text>
        <Text style={styles.heroBody}>
          Phone-first authentication, guided verification, and profile preferences in a calm, polished flow.
        </Text>
      </View>
      <InlineError
        message={
          isConfigured
            ? undefined
            : "Supabase environment variables are not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY before testing auth."
        }
      />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: theme.colors.panel,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg
  },
  heroLabel: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700"
  },
  heroBody: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22
  },
  footerActions: {
    gap: theme.spacing.md
  }
});
