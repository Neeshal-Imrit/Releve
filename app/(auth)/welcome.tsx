import { useEffect } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/auth/AuthUI";
import { APP_NAME, getLaunchDateLabel } from "@/constants/launch";
import { theme } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getPostAuthPath, getProfilePhotoCount } from "@/lib/profilePhotos";

const accent = "#D8C8A8";

export default function WelcomeScreen() {
  const router = useRouter();
  const { isLoading, session, signOut, user } = useAuth();
  const launchDate = getLaunchDateLabel();

  useEffect(() => {
    if (!isLoading && !session) {
      router.replace("/");
      return;
    }

    if (!session?.user.id) {
      return;
    }

    let isMounted = true;

    getProfilePhotoCount(session.user.id)
      .then((photoCount) => {
        if (isMounted && getPostAuthPath(photoCount) === "/photos") {
          router.replace("/photos");
        }
      })
      .catch(() => {
        if (isMounted) {
          router.replace("/photos");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isLoading, router, session]);

  async function handleSignOut() {
    await signOut();
    router.replace("/");
  }

  if (isLoading || !session) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loading}>
          <ActivityIndicator color={accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.accentBar} />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>You&apos;re signed in</Text>
        <Text style={styles.appName}>{APP_NAME}</Text>
        <View style={styles.divider} />
        <Text style={styles.launchLead}>The launch date is</Text>
        <Text style={styles.launchDate}>{launchDate}</Text>
        <Text style={styles.body}>
          We&apos;re putting the finishing touches on something intentional. You&apos;re on the list — we&apos;ll see you
          then.
        </Text>
        {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
      </View>
      <View style={styles.footer}>
        <Button onPress={() => router.push("/edit-profile")}>Edit Profile</Button>
        <Button onPress={handleSignOut} variant="ghost">
          Sign Out
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1
  },
  accentBar: {
    backgroundColor: accent,
    height: 2,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
    opacity: 0.72
  },
  content: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl
  },
  eyebrow: {
    color: accent,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 3,
    marginBottom: theme.spacing.md,
    textTransform: "uppercase"
  },
  appName: {
    color: theme.colors.text,
    fontSize: 52,
    fontWeight: "300",
    letterSpacing: -1.5,
    marginBottom: theme.spacing.lg
  },
  divider: {
    backgroundColor: theme.colors.border,
    height: StyleSheet.hairlineWidth,
    marginBottom: theme.spacing.xl,
    width: 48
  },
  launchLead: {
    color: theme.colors.textMuted,
    fontSize: 16,
    letterSpacing: 0.2,
    marginBottom: theme.spacing.sm,
    textAlign: "center"
  },
  launchDate: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "600",
    letterSpacing: -0.5,
    lineHeight: 34,
    marginBottom: theme.spacing.lg,
    textAlign: "center"
  },
  body: {
    color: theme.colors.textSubtle,
    fontSize: 15,
    lineHeight: 24,
    maxWidth: 320,
    textAlign: "center"
  },
  email: {
    color: theme.colors.textMuted,
    fontSize: 13,
    marginTop: theme.spacing.lg,
    textAlign: "center"
  },
  footer: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg
  },
  loading: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  }
});
