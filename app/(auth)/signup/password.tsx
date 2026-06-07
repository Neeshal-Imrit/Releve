import { useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError } from "@/components/auth/AuthUI";
import { useSignup } from "@/context/SignupContext";
import { MIN_PASSWORD_LENGTH, validatePassword, validatePasswordConfirmation } from "@/utils/validation";

export default function SignupPasswordScreen() {
  const router = useRouter();
  const { setSignupPassword } = useSignup();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function continueToEmail() {
    try {
      setError(undefined);
      setIsLoading(true);

      const passwordError = validatePassword(password) ?? validatePasswordConfirmation(password, confirmPassword);
      if (passwordError) {
        throw new Error(passwordError);
      }

      await setSignupPassword(password);
      router.push("/signup/email");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to save password.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={2}
      subtitle="Use at least 8 characters with one letter and one number."
      title="Create password"
      totalSteps={7}
    >
      <Field
        autoComplete="new-password"
        label="Password"
        onChangeText={setPassword}
        placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
        secureTextEntry
        textContentType="newPassword"
        value={password}
      />
      <Field
        autoComplete="new-password"
        label="Confirm password"
        onChangeText={setConfirmPassword}
        placeholder="Re-enter your password"
        secureTextEntry
        textContentType="newPassword"
        value={confirmPassword}
      />
      <InlineError message={error} />
      <Button loading={isLoading} onPress={continueToEmail}>
        Continue
      </Button>
    </AuthScaffold>
  );
}
