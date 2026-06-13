import { useState } from "react";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { AuthScaffold, Button, Field, InlineError, OptionPill, SectionTitle } from "@/components/auth/AuthUI";
import { theme } from "@/constants/theme";
import { useSignup } from "@/context/SignupContext";

const BIO_LIMIT = 160;
const INTERESTS = ["Art", "Dining", "Fitness", "Travel", "Design", "Music", "Film", "Wellness", "Fashion"];

export default function SignupProfileScreen() {
  const router = useRouter();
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
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setError("Photo library permission is required to add profile photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 5],
      mediaTypes: ["images"],
      quality: 0.85
    });

    if (!result.canceled) {
      updateDraft({ photoUris: [...draft.photoUris, result.assets[0].uri].slice(0, 6) });
    }
  }

  function removePhoto(uri: string) {
    updateDraft({ photoUris: draft.photoUris.filter((item) => item !== uri) });
  }

  async function completeProfile(skipOptionalDetails = false) {
    try {
      setError(undefined);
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
        <Button onPress={() => router.replace("/welcome")}>Continue</Button>
      </AuthScaffold>
    );
  }

  return (
    <AuthScaffold
      eyebrow="Create account"
      step={7}
      subtitle="These details are optional. Add enough texture to make your profile feel intentional."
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
        {draft.photoUris.length < 6 ? (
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
      <Button loading={isLoading} onPress={() => completeProfile()}>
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
