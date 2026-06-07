import { useState } from "react";
import { StyleSheet, Text } from "react-native";

import { AuthScaffold, Button, CountryCodeDropdown, Field, InlineError } from "@/components/auth/AuthUI";
import { DEFAULT_COUNTRY_ID, getDialCode } from "@/constants/countryCodes";
import { theme } from "@/constants/theme";
import { getSupabaseOrThrow } from "@/lib/supabase";
import { formatAuthError } from "@/utils/authErrors";

function buildPhone(countryId: string, nationalPhoneNumber: string) {
  return `${getDialCode(countryId)}${nationalPhoneNumber.replace(/\D/g, "")}`;
}

export default function SignInScreen() {
  const [countryId, setCountryId] = useState(DEFAULT_COUNTRY_ID);
  const [nationalPhoneNumber, setNationalPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  const phone = buildPhone(countryId, nationalPhoneNumber);

  async function signIn() {
    try {
      setError(undefined);
      setMessage(undefined);
      setIsLoading(true);

      if (phone.length < 8) {
        throw new Error("Enter a valid phone number.");
      }

      if (!password) {
        throw new Error("Enter your password.");
      }

      const supabase = getSupabaseOrThrow();
      const { error: authError } = await supabase.auth.signInWithPassword({
        phone,
        password
      });

      if (authError) {
        throw new Error(formatAuthError(authError, "Unable to sign in."));
      }

      setMessage("You are signed in.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to sign in.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthScaffold
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Use the phone number and password attached to your Rélévé account."
    >
      <CountryCodeDropdown onChange={setCountryId} value={countryId} />
      <Field
        keyboardType="phone-pad"
        label="Phone number"
        onChangeText={setNationalPhoneNumber}
        placeholder="555 123 4567"
        textContentType="telephoneNumber"
        value={nationalPhoneNumber}
      />
      <Field
        autoComplete="password"
        label="Password"
        onChangeText={setPassword}
        placeholder="Your password"
        secureTextEntry
        textContentType="password"
        value={password}
      />
      {message ? <Text style={styles.success}>{message}</Text> : null}
      <InlineError message={error} />
      <Button loading={isLoading} onPress={signIn}>
        Sign In
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  success: {
    color: theme.colors.success,
    fontSize: 14,
    lineHeight: 20
  }
});
