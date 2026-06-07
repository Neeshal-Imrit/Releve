import { useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError } from "@/components/auth/AuthUI";
import { useSignup } from "@/context/SignupContext";
import { EMAIL_OTP_LENGTH, validateEmailOtp } from "@/utils/validation";

export default function SignupEmailOtpScreen() {
  const router = useRouter();
  const { draft, sendSignupEmailOtp, verifySignupEmailOtp } = useSignup();
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function verifyCode() {
    try {
      setError(undefined);
      setIsLoading(true);

      const otpError = validateEmailOtp(otp);
      if (otpError) {
        throw new Error(otpError);
      }

      await verifySignupEmailOtp(otp.trim());
      router.push("/signup/liveness");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to verify email code.");
    } finally {
      setIsLoading(false);
    }
  }

  async function resendCode() {
    try {
      setError(undefined);
      setIsLoading(true);
      await sendSignupEmailOtp(draft.email);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to resend email code.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={3}
      subtitle={`Enter the 6-digit code from the email sent to ${draft.email || "your email"}. Do not use the link in the email.`}
      title="Confirm your email"
      totalSteps={7}
    >
      <Field
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="number-pad"
        label="Verification code"
        maxLength={EMAIL_OTP_LENGTH}
        onChangeText={setOtp}
        placeholder="123456"
        textContentType="oneTimeCode"
        value={otp}
      />
      <InlineError message={error} />
      <Button loading={isLoading} onPress={verifyCode}>
        Verify Email
      </Button>
      <Button disabled={isLoading} onPress={resendCode} variant="ghost">
        Resend Code
      </Button>
    </AuthScaffold>
  );
}
