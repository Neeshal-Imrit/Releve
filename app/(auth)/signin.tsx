import { useEffect, useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError } from "@/components/auth/AuthUI";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseOrThrow } from "@/lib/supabase";
import { formatAuthError } from "@/utils/authErrors";
import { isValidEmail, normalizeEmail } from "@/utils/validation";

export default function SignInScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (session) {
      router.replace("/welcome");
    }
  }, [router, session]);

  async function signIn() {
    try {
      setError(undefined);
      setIsLoading(true);

      const normalizedEmail = normalizeEmail(email);

      if (!isValidEmail(normalizedEmail)) {
        throw new Error("Enter a valid email address.");
      }

      if (!password) {
        throw new Error("Enter your password.");
      }

      const supabase = getSupabaseOrThrow();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password
      });

      if (authError) {
        throw new Error(formatAuthError(authError, "Unable to sign in."));
      }

      router.replace("/welcome");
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
      subtitle="Use the email address and password attached to your Révéle account."
    >
      <Field
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        label="Email address"
        onChangeText={setEmail}
        placeholder="you@example.com"
        textContentType="emailAddress"
        value={email}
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
      <InlineError message={error} />
      <Button loading={isLoading} onPress={signIn}>
        Sign In
      </Button>
    </AuthScaffold>
  );
}
