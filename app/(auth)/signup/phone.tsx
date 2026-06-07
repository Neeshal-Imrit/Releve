import { useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, CountryCodeDropdown, Field, InlineError } from "@/components/auth/AuthUI";
import { useSignup } from "@/context/SignupContext";
import { validateNationalPhoneNumber } from "@/utils/validation";

export default function SignupPhoneScreen() {
  const router = useRouter();
  const { draft, sendSignupOtp, updateDraft } = useSignup();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function continueToOtp() {
    try {
      setError(undefined);
      setIsLoading(true);

      const phoneError = validateNationalPhoneNumber(draft.nationalPhoneNumber);
      if (phoneError) {
        throw new Error(phoneError);
      }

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
      totalSteps={7}
    >
      <CountryCodeDropdown
        onChange={(countryId) => updateDraft({ countryId })}
        value={draft.countryId}
      />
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
