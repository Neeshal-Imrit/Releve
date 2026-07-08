import { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { pickProfileImage } from "@/utils/pickProfileImage";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";

import {
  AuthScaffold,
  Button,
  DateOfBirthPicker,
  Field,
  InlineError,
  OptionPill,
  SectionTitle
} from "@/components/auth/AuthUI";
import { REQUIRED_PROFILE_PHOTOS } from "@/constants/profilePhotos";
import { theme } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getUserProfile, profileToEditValues, updateUserProfile, type ProfileEditValues } from "@/lib/profile";
import type { Gender, Preference } from "@/types/profile";
import { isAtLeastLegalAge, isValidIsoDate } from "@/utils/validation";

const BIO_LIMIT = 160;
const INTERESTS = ["Art", "Dining", "Fitness", "Travel", "Design", "Music", "Film", "Wellness", "Fashion"];

const GENDER_OPTIONS: Array<{ label: string; value: Gender }> = [
  { label: "Woman", value: "woman" },
  { label: "Man", value: "man" },
  { label: "Non-binary", value: "non_binary" },
  { label: "Self describe", value: "self_describe" },
  { label: "Prefer not to say", value: "prefer_not_to_say" }
];

const PREFERENCES: Array<{ label: string; value: Preference }> = [
  { label: "Men", value: "men" },
  { label: "Women", value: "women" },
  { label: "Everyone", value: "everyone" }
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { isLoading: isAuthLoading, session } = useAuth();
  const [values, setValues] = useState<ProfileEditValues | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();

  const loadProfile = useCallback(async () => {
    if (!session?.user.id) {
      return;
    }

    setIsLoadingProfile(true);
    setError(undefined);

    try {
      const profile = await getUserProfile(session.user.id);

      if (!profile) {
        setValues(null);
        setError("Profile not found.");
        return;
      }

      setValues(profileToEditValues(profile));
    } catch (caughtError) {
      setValues(null);
      setError(caughtError instanceof Error ? caughtError.message : "Unable to load profile.");
    } finally {
      setIsLoadingProfile(false);
    }
  }, [session?.user.id]);

  useEffect(() => {
    if (!isAuthLoading && !session) {
      router.replace("/signin");
    }
  }, [isAuthLoading, router, session]);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile])
  );

  function updateValues(nextValues: Partial<ProfileEditValues>) {
    setValues((current) => (current ? { ...current, ...nextValues } : current));
  }

  function toggleInterest(interest: string) {
    if (!values) {
      return;
    }

    const exists = values.interests.includes(interest);
    updateValues({
      interests: exists ? values.interests.filter((item) => item !== interest) : [...values.interests, interest]
    });
  }

  async function pickPhoto() {
    if (!values || values.photoUris.length >= REQUIRED_PROFILE_PHOTOS) {
      return;
    }

    const uri = await pickProfileImage();

    if (uri) {
      setError(undefined);
      updateValues({
        photoUris: [...values.photoUris, uri].slice(0, REQUIRED_PROFILE_PHOTOS)
      });
    }
  }

  function removePhoto(uri: string) {
    if (!values) {
      return;
    }

    updateValues({
      photoUris: values.photoUris.filter((item) => item !== uri)
    });
  }

  async function saveProfile() {
    if (!session?.user.id || !values) {
      return;
    }

    if (values.photoUris.length !== REQUIRED_PROFILE_PHOTOS) {
      setError(`Add exactly ${REQUIRED_PROFILE_PHOTOS} photos before saving.`);
      return;
    }

    if (!isValidIsoDate(values.dateOfBirth)) {
      setError("Select your date of birth.");
      return;
    }

    if (!isAtLeastLegalAge(values.dateOfBirth)) {
      setError("You must be at least 18 years old to use Révéle.");
      return;
    }

    if (!values.gender) {
      setError("Select a gender option.");
      return;
    }

    if (!values.preference) {
      setError("Choose who you would like to meet.");
      return;
    }

    try {
      setError(undefined);
      setIsSaving(true);
      await updateUserProfile(session.user.id, values);
      await loadProfile();
      router.replace("/welcome");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to save profile.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isAuthLoading || isLoadingProfile) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={theme.colors.text} />
      </View>
    );
  }

  if (!values) {
    return (
      <AuthScaffold eyebrow="Your profile" title="Edit profile">
        <InlineError message={error ?? "Unable to load profile."} />
        <Button onPress={() => router.replace("/welcome")} variant="ghost">
          Back
        </Button>
      </AuthScaffold>
    );
  }

  return (
    <AuthScaffold
      eyebrow="Your profile"
      subtitle="Update your photos and details while you wait for launch."
      title="Edit profile"
    >
      <SectionTitle>Photos</SectionTitle>
      <View style={styles.photoGrid}>
        {values.photoUris.map((uri, index) => (
          <Pressable key={`${uri}-${index}`} onPress={() => removePhoto(uri)} style={styles.photoWrap}>
            <Image resizeMode="cover" source={{ uri }} style={styles.photo} />
          </Pressable>
        ))}
        {values.photoUris.length < REQUIRED_PROFILE_PHOTOS ? (
          <Pressable onPress={pickPhoto} style={styles.addPhoto}>
            <Text style={styles.addPhotoText}>+</Text>
          </Pressable>
        ) : null}
      </View>

      <DateOfBirthPicker
        label="Date of birth"
        onChange={(dateOfBirth) => updateValues({ dateOfBirth })}
        value={values.dateOfBirth}
      />

      <SectionTitle>Gender</SectionTitle>
      <View style={styles.pillGrid}>
        {GENDER_OPTIONS.map((option) => (
          <OptionPill
            key={option.value}
            selected={values.gender === option.value}
            onPress={() => updateValues({ gender: option.value })}
          >
            {option.label}
          </OptionPill>
        ))}
      </View>

      <SectionTitle>Preferences</SectionTitle>
      <View style={styles.pillGrid}>
        {PREFERENCES.map((option) => (
          <OptionPill
            key={option.value}
            selected={values.preference === option.value}
            onPress={() => updateValues({ preference: option.value })}
          >
            {option.label}
          </OptionPill>
        ))}
      </View>

      <SectionTitle>Interests</SectionTitle>
      <View style={styles.pillGrid}>
        {INTERESTS.map((interest) => (
          <OptionPill
            key={interest}
            selected={values.interests.includes(interest)}
            onPress={() => toggleInterest(interest)}
          >
            {interest}
          </OptionPill>
        ))}
      </View>

      <SectionTitle>Bio</SectionTitle>
      <Field
        label={`Short bio (${values.bio.length}/${BIO_LIMIT})`}
        maxLength={BIO_LIMIT}
        multiline
        numberOfLines={4}
        onChangeText={(bio) => updateValues({ bio })}
        placeholder="A quiet sentence about what moves you."
        style={styles.bio}
        value={values.bio}
      />

      <InlineError message={error} />
      <Button
        disabled={values.photoUris.length !== REQUIRED_PROFILE_PHOTOS}
        loading={isSaving}
        onPress={saveProfile}
      >
        Save Profile
      </Button>
      <Button disabled={isSaving} onPress={() => router.replace("/welcome")} variant="ghost">
        Back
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
