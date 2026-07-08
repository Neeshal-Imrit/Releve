import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { pickProfileImage } from "@/utils/pickProfileImage";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScaffold, Button, InlineError, SectionTitle } from "@/components/auth/AuthUI";
import { REQUIRED_PROFILE_PHOTOS } from "@/constants/profilePhotos";
import { theme } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getProfilePhotoUrls, saveProfilePhotoUris } from "@/lib/profilePhotos";

export default function ProfilePhotosScreen() {
  const router = useRouter();
  const { isLoading: isAuthLoading, session } = useAuth();
  const [existingPhotos, setExistingPhotos] = useState<string[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();

  const totalPhotos = existingPhotos.length + pendingPhotos.length;
  const photosNeeded = Math.max(REQUIRED_PROFILE_PHOTOS - totalPhotos, 0);
  const canAddMore = totalPhotos < REQUIRED_PROFILE_PHOTOS;

  useEffect(() => {
    if (!isAuthLoading && !session) {
      router.replace("/signin");
    }
  }, [isAuthLoading, router, session]);

  useEffect(() => {
    if (!session?.user.id) {
      return;
    }

    let isMounted = true;

    getProfilePhotoUrls(session.user.id)
      .then((photoUrls) => {
        if (isMounted) {
          setExistingPhotos(photoUrls);
        }
      })
      .catch((caughtError) => {
        if (isMounted) {
          setError(caughtError instanceof Error ? caughtError.message : "Unable to load profile photos.");
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingProfile(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [session?.user.id]);

  async function pickPhoto() {
    if (!canAddMore) {
      return;
    }

    const uri = await pickProfileImage();

    if (uri) {
      setError(undefined);
      setPendingPhotos((current) => {
        const remaining = REQUIRED_PROFILE_PHOTOS - existingPhotos.length - current.length;

        if (remaining <= 0) {
          return current;
        }

        return [...current, uri];
      });
    }
  }

  function removePendingPhoto(uri: string) {
    setPendingPhotos((current) => current.filter((item) => item !== uri));
  }

  async function saveAndContinue() {
    if (!session?.user.id) {
      return;
    }

    if (totalPhotos !== REQUIRED_PROFILE_PHOTOS) {
      setError(`Add exactly ${REQUIRED_PROFILE_PHOTOS} photos to continue.`);
      return;
    }

    try {
      setError(undefined);
      setIsSaving(true);

      const savedUrls = await saveProfilePhotoUris(session.user.id, [...existingPhotos, ...pendingPhotos]);
      setExistingPhotos(savedUrls);
      setPendingPhotos([]);
      router.replace("/welcome");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to save profile photos.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isAuthLoading || isLoadingProfile || !session) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={theme.colors.text} />
      </View>
    );
  }

  return (
    <AuthScaffold
      eyebrow="Complete your profile"
      subtitle={`Add exactly ${REQUIRED_PROFILE_PHOTOS} photos before continuing.`}
      title="Profile photos"
    >
      <Text style={styles.progress}>
        {totalPhotos}/{REQUIRED_PROFILE_PHOTOS} added
        {photosNeeded > 0 ? ` · ${photosNeeded} more needed` : ""}
      </Text>

      <SectionTitle>Your photos</SectionTitle>
      <View style={styles.photoGrid}>
        {existingPhotos.map((uri) => (
          <View key={uri} style={styles.photoWrap}>
            <Image resizeMode="cover" source={{ uri }} style={styles.photo} />
          </View>
        ))}
        {pendingPhotos.map((uri) => (
          <Pressable key={uri} onPress={() => removePendingPhoto(uri)} style={styles.photoWrap}>
            <Image resizeMode="cover" source={{ uri }} style={styles.photo} />
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        ))}
        {canAddMore ? (
          <Pressable onPress={pickPhoto} style={styles.addPhoto}>
            <Text style={styles.addPhotoText}>+</Text>
            <Text style={styles.addPhotoLabel}>Add photo</Text>
          </Pressable>
        ) : null}
      </View>

      <InlineError message={error} />
      <Button disabled={totalPhotos !== REQUIRED_PROFILE_PHOTOS} loading={isSaving} onPress={saveAndContinue}>
        Continue
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center"
  },
  progress: {
    color: theme.colors.textMuted,
    fontSize: 14
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  photoWrap: {
    borderRadius: theme.radius.md,
    gap: theme.spacing.xs,
    overflow: "hidden"
  },
  photo: {
    backgroundColor: theme.colors.panel,
    borderRadius: theme.radius.md,
    height: 112,
    width: 90
  },
  removeText: {
    color: theme.colors.textMuted,
    fontSize: 12,
    textAlign: "center"
  },
  addPhoto: {
    alignItems: "center",
    backgroundColor: theme.colors.panel,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderStyle: "dashed",
    borderWidth: 1,
    height: 112,
    justifyContent: "center",
    width: 90
  },
  addPhotoText: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: "300"
  },
  addPhotoLabel: {
    color: theme.colors.textMuted,
    fontSize: 12
  }
});
