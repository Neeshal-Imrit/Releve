import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AuthScaffold, Button, Field, InlineError, OptionPill } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { getSupabaseOrThrow } from "@/lib/supabase";

const COUNTRY_CODES = ["+1", "+44", "+33", "+230"];

function buildPhone(countryCode: string, nationalPhoneNumber: string) {
  return `${countryCode}${nationalPhoneNumber.replace(/\D/g, "")}`;
}

export default function SignInScreen() {
  const [countryCode, setCountryCode] = useState("+1");
  const [nationalPhoneNumber, setNationalPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  const phone = buildPhone(countryCode, nationalPhoneNumber);

  async function sendOtp() {
    try {
      setError(undefined);
      setMessage(undefined);
      setIsLoading(true);

      if (phone.length < 8) {
        throw new Error("Enter a valid phone number.");
      }

      const supabase = getSupabaseOrThrow();
      const { error: authError } = await supabase.auth.signInWithOtp({
        phone,
        options: {
          shouldCreateUser: false
        }
      });

      if (authError) {
        throw authError;
      }

      setIsOtpSent(true);
      setMessage("We sent a secure code to your phone.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to send code.");
    } finally {
      setIsLoading(false);
    }
  }

  async function verifyOtp() {
    try {
      setError(undefined);
      setMessage(undefined);
      setIsLoading(true);

      if (otp.trim().length < 4) {
        throw new Error("Enter the code sent by SMS.");
      }

      const supabase = getSupabaseOrThrow();
      const { error: authError } = await supabase.auth.verifyOtp({
        phone,
        token: otp.trim(),
        type: "sms"
      });

      if (authError) {
        throw authError;
      }

      setMessage("You are signed in.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to verify code.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Use the phone number attached to your Rélévé account."
    >
      <Text style={styles.label}>Country code</Text>
      <View style={styles.pillRow}>
        {COUNTRY_CODES.map((code) => (
          <OptionPill key={code} selected={countryCode === code} onPress={() => setCountryCode(code)}>
            {code}
          </OptionPill>
        ))}
      </View>
      <Field
        editable={!isOtpSent}
        keyboardType="phone-pad"
        label="Phone number"
        onChangeText={setNationalPhoneNumber}
        placeholder="555 123 4567"
        textContentType="telephoneNumber"
        value={nationalPhoneNumber}
      />
      {isOtpSent ? (
        <Field
          keyboardType="number-pad"
          label="Verification code"
          maxLength={8}
          onChangeText={setOtp}
          placeholder="123456"
          textContentType="oneTimeCode"
          value={otp}
        />
      ) : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      <InlineError message={error} />
      <Button loading={isLoading} onPress={isOtpSent ? verifyOtp : sendOtp}>
        {isOtpSent ? "Verify Code" : "Send Code"}
      </Button>
      {isOtpSent ? (
        <Button disabled={isLoading} onPress={sendOtp} variant="ghost">
          Resend Code
        </Button>
      ) : null}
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
  },
  success: {
    color: theme.colors.success,
    fontSize: 14,
    lineHeight: 20
  }
});
