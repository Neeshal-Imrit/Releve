import { useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError } from "@/components/auth/AuthUI";
import { useSignup } from "@/context/SignupContext";

export default function SignupOtpScreen() {
  const router = useRouter();
  const { draft, sendSignupOtp, verifySignupOtp } = useSignup();
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function verifyCode() {
    try {
      setError(undefined);
      setIsLoading(true);

      if (otp.trim().length < 4) {
        throw new Error("Enter the SMS verification code.");
      }

      await verifySignupOtp(otp.trim());
      router.push("/signup/liveness");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to verify code.");
    } finally {
      setIsLoading(false);
    }
  }

  async function resendCode() {
    try {
      setError(undefined);
      setIsLoading(true);
      await sendSignupOtp();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to resend code.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={1}
      subtitle={`Enter the one-time code sent to ${draft.phone || "your phone"}.`}
      title="Confirm the code"
      totalSteps={5}
    >
      <Field
        autoFocus
        keyboardType="number-pad"
        label="Verification code"
        maxLength={8}
        onChangeText={setOtp}
        placeholder="123456"
        textContentType="oneTimeCode"
        value={otp}
      />
      <InlineError message={error} />
      <Button loading={isLoading} onPress={verifyCode}>
        Verify Phone
      </Button>
      <Button disabled={isLoading} onPress={resendCode} variant="ghost">
        Resend Code
      </Button>
    </AuthScaffold>
  );
}
