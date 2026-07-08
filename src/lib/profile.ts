import { REQUIRED_PROFILE_PHOTOS } from "@/constants/profilePhotos";
import { getSupabaseOrThrow } from "@/lib/supabase";
import { resolveProfilePhotoUrls } from "@/lib/profilePhotos";
import type { Gender, Preference, Profile } from "@/types/profile";

export type ProfileEditValues = {
  photoUris: string[];
  dateOfBirth: string;
  gender: Gender | null;
  preference: Preference | null;
  interests: string[];
  bio: string;
};

export async function getUserProfile(userId: string) {
  const supabase = getSupabaseOrThrow();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export function profileToEditValues(profile: Profile): ProfileEditValues {
  return {
    photoUris: profile.photo_urls,
    dateOfBirth: profile.date_of_birth ?? "",
    gender: profile.gender,
    preference: profile.preference,
    interests: profile.interests,
    bio: profile.bio ?? ""
  };
}

export async function updateUserProfile(userId: string, values: ProfileEditValues) {
  if (values.photoUris.length !== REQUIRED_PROFILE_PHOTOS) {
    throw new Error(`Add exactly ${REQUIRED_PROFILE_PHOTOS} photos before saving.`);
  }

  if (!values.gender || !values.preference) {
    throw new Error("Select your gender and preference before saving.");
  }

  const supabase = getSupabaseOrThrow();
  const photoUrls = await resolveProfilePhotoUrls(userId, values.photoUris);

  const { error } = await supabase
    .from("profiles")
    .update({
      photo_urls: photoUrls,
      date_of_birth: values.dateOfBirth,
      gender: values.gender,
      preference: values.preference,
      interests: values.interests,
      bio: values.bio.trim() || null
    })
    .eq("id", userId);

  if (error) {
    throw error;
  }

  return photoUrls;
}
