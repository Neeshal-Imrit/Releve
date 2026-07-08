import { useEffect, useState } from "react";
import { useRouter } from "expo-router";

import { AuthScaffold, Button, Field, InlineError } from "@/components/auth/AuthUI";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseOrThrow } from "@/lib/supabase";
import { navigateAfterAuth } from "@/lib/navigateAfterAuth";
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
    const userId = session?.user.id;

    if (!userId) {
      return;
    }

    let isMounted = true;

    async function redirectSignedInUser(signedInUserId: string) {
      try {
        await navigateAfterAuth(signedInUserId, router);
      } catch (caughtError) {
        if (isMounted) {
          setError(caughtError instanceof Error ? caughtError.message : "Unable to continue.");
        }
      }
    }

    void redirectSignedInUser(userId);

    return () => {
      isMounted = false;
    };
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
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password
      });

      if (authError) {
        throw new Error(formatAuthError(authError, "Unable to sign in."));
      }

      if (!data.user?.id) {
        throw new Error("Unable to sign in.");
      }

      await navigateAfterAuth(data.user.id, router);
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
