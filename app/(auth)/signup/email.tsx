import { useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError } from "@/components/auth/AuthUI";
import { useSignup } from "@/context/SignupContext";

export default function SignupEmailScreen() {
  const router = useRouter();
  const { draft, sendSignupEmailOtp, updateDraft } = useSignup();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function continueToEmailOtp() {
    try {
      setError(undefined);
      setIsLoading(true);
      await sendSignupEmailOtp(draft.email);
      router.push("/signup/email-otp");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to send email verification code.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={3}
      subtitle="Add a unique email address. We will email you a 6-digit code to enter in the app."
      title="Verify your email"
      totalSteps={7}
    >
      <Field
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        label="Email address"
        onChangeText={(email) => updateDraft({ email })}
        placeholder="you@example.com"
        textContentType="emailAddress"
        value={draft.email}
      />
      <InlineError message={error} />
      <Button loading={isLoading} onPress={continueToEmailOtp}>
        Send Verification Code
      </Button>
    </AuthScaffold>
  );
}
