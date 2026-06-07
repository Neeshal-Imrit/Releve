import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AuthScaffold, Button, InlineError, OptionPill } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { useSignup } from "@/context/SignupContext";
import type { Preference } from "@/types/profile";

const PREFERENCES: Array<{ label: string; value: Preference }> = [
  { label: "Men", value: "men" },
  { label: "Women", value: "women" },
  { label: "Everyone", value: "everyone" }
];

export default function SignupPreferencesScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useSignup();
  const [error, setError] = useState<string>();

  function continueToProfile() {
    setError(undefined);

    if (!draft.preference) {
      setError("Choose who you would like to meet.");
      return;
    }

    router.push("/signup/profile");
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={6}
      subtitle="Tell us who you are open to meeting. You can refine this later."
      title="Preferences"
      totalSteps={7}
    >
      <View style={styles.pillGrid}>
        {PREFERENCES.map((option) => (
          <OptionPill
            key={option.value}
            selected={draft.preference === option.value}
            onPress={() => updateDraft({ preference: option.value })}
          >
            {option.label}
          </OptionPill>
        ))}
      </View>
      <InlineError message={error} />
      <Button onPress={continueToProfile}>Continue</Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  pillGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  }
});
