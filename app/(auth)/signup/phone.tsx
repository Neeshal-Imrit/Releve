import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError, OptionPill } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { useSignup } from "@/context/SignupContext";

const COUNTRY_CODES = ["+1", "+44", "+33", "+230"];

export default function SignupPhoneScreen() {
  const router = useRouter();
  const { draft, sendSignupOtp, updateDraft } = useSignup();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function continueToOtp() {
    try {
      setError(undefined);
      setIsLoading(true);
      await sendSignupOtp();
      router.push("/signup/otp");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to send verification code.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={1}
      subtitle="Start with a phone number. We will send a one-time code through Supabase Auth SMS."
      title="Verify your phone"
      totalSteps={5}
    >
      <Text style={styles.label}>Country code</Text>
      <View style={styles.pillRow}>
        {COUNTRY_CODES.map((code) => (
          <OptionPill key={code} selected={draft.countryCode === code} onPress={() => updateDraft({ countryCode: code })}>
            {code}
          </OptionPill>
        ))}
      </View>
      <Field
        keyboardType="phone-pad"
        label="Phone number"
        onChangeText={(value) => updateDraft({ nationalPhoneNumber: value })}
        placeholder="555 123 4567"
        textContentType="telephoneNumber"
        value={draft.nationalPhoneNumber}
      />
      <InlineError message={error} />
      <Button loading={isLoading} onPress={continueToOtp}>
        Send Verification Code
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  label: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: "600"
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  }
});
