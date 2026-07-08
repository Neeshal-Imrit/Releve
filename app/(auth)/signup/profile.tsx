import { useState } from "react";
import { useRouter } from "expo-router";
import { pickProfileImage } from "@/utils/pickProfileImage";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScaffold, Button, Field, InlineError, OptionPill, SectionTitle } from "@/components/auth/AuthUI";
import { REQUIRED_PROFILE_PHOTOS } from "@/constants/profilePhotos";
import { theme } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useSignup } from "@/context/SignupContext";
import { navigateAfterAuth } from "@/lib/navigateAfterAuth";

const BIO_LIMIT = 160;
const INTERESTS = ["Art", "Dining", "Fitness", "Travel", "Design", "Music", "Film", "Wellness", "Fashion"];

export default function SignupProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { draft, resetDraft, submitProfile, updateDraft } = useSignup();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [isComplete, setIsComplete] = useState(false);

  function toggleInterest(interest: string) {
    const exists = draft.interests.includes(interest);
    updateDraft({
      interests: exists ? draft.interests.filter((item) => item !== interest) : [...draft.interests, interest]
    });
  }

  async function pickPhoto() {
    const uri = await pickProfileImage();

    if (uri) {
      setError(undefined);
      updateDraft({ photoUris: [...draft.photoUris, uri].slice(0, REQUIRED_PROFILE_PHOTOS) });
    }
  }

  function removePhoto(uri: string) {
    updateDraft({ photoUris: draft.photoUris.filter((item) => item !== uri) });
  }

  async function completeProfile(skipOptionalDetails = false) {
    try {
      setError(undefined);

      if (!skipOptionalDetails && draft.photoUris.length !== REQUIRED_PROFILE_PHOTOS) {
        setError(`Add exactly ${REQUIRED_PROFILE_PHOTOS} photos to finish your profile.`);
        return;
      }

      setIsLoading(true);
      await submitProfile({ skipOptionalDetails });
      resetDraft();
      setIsComplete(true);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to save profile.");
    } finally {
      setIsLoading(false);
    }
  }

  if (isComplete) {
    return (
      <AuthScaffold
        eyebrow="You're in"
        subtitle="Your profile has been saved."
        title="Welcome to Révéle"
      >
        <Button
          onPress={() => {
            if (user?.id) {
              void navigateAfterAuth(user.id, router);
            } else {
              router.replace("/welcome");
            }
          }}
        >
          Continue
        </Button>
      </AuthScaffold>
    );
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={7}
      subtitle="Add exactly 6 photos, or skip this step and add them after sign-in."
      title="Profile"
      totalSteps={7}
    >
      <SectionTitle>Photos</SectionTitle>
      <View style={styles.photoGrid}>
        {draft.photoUris.map((uri) => (
          <Pressable key={uri} onPress={() => removePhoto(uri)} style={styles.photoWrap}>
            <Image source={{ uri }} style={styles.photo} />
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        ))}
        {draft.photoUris.length < REQUIRED_PROFILE_PHOTOS ? (
          <Pressable onPress={pickPhoto} style={styles.addPhoto}>
            <Text style={styles.addPhotoText}>+</Text>
            <Text style={styles.addPhotoLabel}>Add photo</Text>
          </Pressable>
        ) : null}
      </View>

      <SectionTitle>Interests</SectionTitle>
      <View style={styles.pillGrid}>
        {INTERESTS.map((interest) => (
          <OptionPill key={interest} selected={draft.interests.includes(interest)} onPress={() => toggleInterest(interest)}>
            {interest}
          </OptionPill>
        ))}
      </View>

      <SectionTitle>Bio</SectionTitle>
      <Field
        label={`Short bio (${draft.bio.length}/${BIO_LIMIT})`}
        maxLength={BIO_LIMIT}
        multiline
        numberOfLines={4}
        onChangeText={(bio) => updateDraft({ bio })}
        placeholder="A quiet sentence about what moves you."
        style={styles.bio}
        value={draft.bio}
      />
      <InlineError message={error} />
      <Button
        disabled={isLoading || draft.photoUris.length !== REQUIRED_PROFILE_PHOTOS}
        loading={isLoading}
        onPress={() => completeProfile()}
      >
        Finish Profile
      </Button>
      <Button disabled={isLoading} onPress={() => completeProfile(true)} variant="ghost">
        Skip Optional Details
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  photoWrap: {
    gap: theme.spacing.xs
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
  },
  pillGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  bio: {
    minHeight: 120,
    textAlignVertical: "top"
  }
});
