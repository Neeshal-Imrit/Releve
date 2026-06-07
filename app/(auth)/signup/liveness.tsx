import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { AuthScaffold, Button, InlineError } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { useSignup } from "@/context/SignupContext";

export default function SignupLivenessScreen() {
  const router = useRouter();
  const { draft, markLivenessVerified } = useSignup();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function runMockCheck() {
    try {
      setError(undefined);
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 650));
      markLivenessVerified();
      router.push("/signup/demographics");
    } catch {
      setError("Unable to complete verification.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={4}
      subtitle="This placeholder preserves the integration seam for a camera-backed identity provider."
      title="Liveness check"
      totalSteps={7}
    >
      <View style={styles.cameraStub}>
        <View style={styles.faceRing}>
          <Text style={styles.faceText}>Selfie</Text>
        </View>
        <Text style={styles.stubText}>
          Camera integration stub. Replace this handler with your provider SDK and keep writing the result to
          verification_status.
        </Text>
      </View>
      <Text style={styles.status}>Status: {draft.verificationStatus}</Text>
      <InlineError message={error} />
      <Button loading={isLoading} onPress={runMockCheck}>
        Mock Verify Identity
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  cameraStub: {
    alignItems: "center",
    backgroundColor: theme.colors.panel,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    gap: theme.spacing.lg,
    minHeight: 320,
    justifyContent: "center",
    padding: theme.spacing.lg
  },
  faceRing: {
    alignItems: "center",
    borderColor: theme.colors.text,
    borderRadius: 72,
    borderWidth: 2,
    height: 144,
    justifyContent: "center",
    width: 144
  },
  faceText: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700"
  },
  stubText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center"
  },
  status: {
    color: theme.colors.textMuted,
    fontSize: 14
  }
});
