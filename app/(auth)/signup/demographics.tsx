import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AuthScaffold, Button, Field, InlineError, OptionPill } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { useSignup } from "@/context/SignupContext";
import type { Gender } from "@/types/profile";
import { formatDateOfBirthInput, isAtLeastLegalAge, isValidIsoDate } from "@/utils/validation";

const GENDER_OPTIONS: Array<{ label: string; value: Gender }> = [
  { label: "Woman", value: "woman" },
  { label: "Man", value: "man" },
  { label: "Non-binary", value: "non_binary" },
  { label: "Self describe", value: "self_describe" },
  { label: "Prefer not to say", value: "prefer_not_to_say" }
];

export default function SignupDemographicsScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useSignup();
  const [error, setError] = useState<string>();

  function continueToPreferences() {
    setError(undefined);

    if (!isValidIsoDate(draft.dateOfBirth)) {
      setError("Enter your date of birth as YYYY-MM-DD.");
      return;
    }

    if (!isAtLeastLegalAge(draft.dateOfBirth)) {
      setError("You must be at least 18 years old to use Rélévé.");
      return;
    }

    if (!draft.gender) {
      setError("Select a gender option.");
      return;
    }

    router.push("/signup/preferences");
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={5}
      subtitle="Confirm your eligibility and choose the profile details you want represented."
      title="Core details"
      totalSteps={7}
    >
      <Field
        keyboardType="number-pad"
        label="Date of birth"
        maxLength={10}
        onChangeText={(dateOfBirth) => updateDraft({ dateOfBirth: formatDateOfBirthInput(dateOfBirth) })}
        placeholder="YYYY-MM-DD"
        value={draft.dateOfBirth}
      />
      <View style={styles.pillGrid}>
        {GENDER_OPTIONS.map((option) => (
          <OptionPill
            key={option.value}
            selected={draft.gender === option.value}
            onPress={() => updateDraft({ gender: option.value })}
          >
            {option.label}
          </OptionPill>
        ))}
      </View>
      <InlineError message={error} />
      <Button onPress={continueToPreferences}>Continue</Button>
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
