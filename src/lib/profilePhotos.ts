import { REQUIRED_PROFILE_PHOTOS } from "@/constants/profilePhotos";
import { getSupabaseOrThrow } from "@/lib/supabase";
import { File } from "expo-file-system";

const PROFILE_PHOTO_BUCKET = "profile-photos";

export type PostAuthPath = "/photos" | "/welcome";

function isRemotePhotoUri(uri: string) {
  return uri.startsWith("http://") || uri.startsWith("https://");
}

function getImageContentType(uri: string) {
  const extension = uri.split(".").pop()?.split("?")[0]?.toLowerCase();

  switch (extension) {
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "heic":
    case "heif":
      return "image/heic";
    default:
      return "image/jpeg";
  }
}

function getImageExtension(contentType: string) {
  switch (contentType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/heic":
    case "image/heif":
      return "heic";
    default:
      return "jpg";
  }
}

async function readLocalImage(uri: string) {
  const file = new File(uri);
  const contentType = getImageContentType(uri);

  return {
    arrayBuffer: await file.arrayBuffer(),
    contentType
  };
}

export function getPostAuthPath(photoCount: number): PostAuthPath {
  return photoCount < REQUIRED_PROFILE_PHOTOS ? "/photos" : "/welcome";
}

export async function getProfilePhotoCount(userId: string) {
  const supabase = getSupabaseOrThrow();
  const { data, error } = await supabase.from("profiles").select("photo_urls").eq("id", userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data?.photo_urls?.length ?? 0;
}

export async function getProfilePhotoUrls(userId: string) {
  const supabase = getSupabaseOrThrow();
  const { data, error } = await supabase.from("profiles").select("photo_urls").eq("id", userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data?.photo_urls ?? [];
}

export async function uploadProfilePhotoUris(userId: string, uris: string[]) {
  const supabase = getSupabaseOrThrow();
  const photoUrls: string[] = [];

  for (const uri of uris) {
    const { arrayBuffer, contentType } = await readLocalImage(uri);
    const extension = getImageExtension(contentType);
    const filePath = `${userId}/${Date.now()}-${photoUrls.length}.${extension}`;
    const { error: uploadError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).upload(filePath, arrayBuffer, {
      contentType,
      upsert: true
    });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage.from(PROFILE_PHOTO_BUCKET).getPublicUrl(filePath);
    photoUrls.push(data.publicUrl);
  }

  return photoUrls;
}

export async function resolveProfilePhotoUrls(userId: string, photoUris: string[]) {
  if (photoUris.length !== REQUIRED_PROFILE_PHOTOS) {
    throw new Error(`Add exactly ${REQUIRED_PROFILE_PHOTOS} photos before saving.`);
  }

  const remote = photoUris.filter(isRemotePhotoUri);
  const local = photoUris.filter((uri) => !isRemotePhotoUri(uri));
  const uploaded = local.length > 0 ? await uploadProfilePhotoUris(userId, local) : [];

  return [...remote, ...uploaded].slice(0, REQUIRED_PROFILE_PHOTOS);
}

export async function saveProfilePhotoUris(userId: string, photoUris: string[]) {
  const supabase = getSupabaseOrThrow();
  const photoUrls = await resolveProfilePhotoUrls(userId, photoUris);

  const { data, error } = await supabase
    .from("profiles")
    .update({ photo_urls: photoUrls })
    .eq("id", userId)
    .select("photo_urls")
    .single();

  if (error) {
    throw error;
  }

  return data.photo_urls;
}

export async function appendProfilePhotos(userId: string, localUris: string[]) {
  const existing = await getProfilePhotoUrls(userId);
  return saveProfilePhotoUris(userId, [...existing, ...localUris].slice(0, REQUIRED_PROFILE_PHOTOS));
}