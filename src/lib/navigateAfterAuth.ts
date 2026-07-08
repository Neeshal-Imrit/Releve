import type { Router } from "expo-router";

import { getPostAuthPath, getProfilePhotoCount } from "@/lib/profilePhotos";

export async function navigateAfterAuth(userId: string, router: Pick<Router, "replace">) {
  const photoCount = await getProfilePhotoCount(userId);
  router.replace(getPostAuthPath(photoCount));
}
