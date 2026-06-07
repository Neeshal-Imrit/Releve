import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";

import { getSupabaseOrThrow } from "@/lib/supabase";
import type { Database, Gender, Preference, VerificationStatus } from "@/types/profile";

const PROFILE_PHOTO_BUCKET = "profile-photos";

export type SignupDraft = {
  countryCode: string;
  nationalPhoneNumber: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender | null;
  preference: Preference | null;
  verificationStatus: VerificationStatus;
  interests: string[];
  bio: string;
  photoUris: string[];
};

type SignupContextValue = {
  draft: SignupDraft;
  updateDraft: (nextDraft: Partial<SignupDraft>) => void;
  resetDraft: () => void;
  sendSignupOtp: () => Promise<void>;
  verifySignupOtp: (token: string) => Promise<void>;
  markLivenessVerified: () => void;
  submitProfile: () => Promise<void>;
};

const initialDraft: SignupDraft = {
  countryCode: "+1",
  nationalPhoneNumber: "",
  phone: "",
  dateOfBirth: "",
  gender: null,
  preference: null,
  verificationStatus: "pending",
  interests: [],
  bio: "",
  photoUris: []
};

const SignupContext = createContext<SignupContextValue | undefined>(undefined);

function normalizePhone(countryCode: string, nationalPhoneNumber: string) {
  const digits = nationalPhoneNumber.replace(/\D/g, "");
  return `${countryCode}${digits}`;
}

export function SignupProvider({ children }: PropsWithChildren) {
  const [draft, setDraft] = useState<SignupDraft>(initialDraft);

  const value = useMemo<SignupContextValue>(
    () => ({
      draft,
      updateDraft: (nextDraft) => {
        setDraft((current) => {
          const next = { ...current, ...nextDraft };

          if (nextDraft.countryCode !== undefined || nextDraft.nationalPhoneNumber !== undefined) {
            next.phone = normalizePhone(next.countryCode, next.nationalPhoneNumber);
          }

          return next;
        });
      },
      resetDraft: () => {
        setDraft(initialDraft);
      },
      sendSignupOtp: async () => {
        const phone = normalizePhone(draft.countryCode, draft.nationalPhoneNumber);
        if (phone.length < 8) {
          throw new Error("Enter a valid phone number including country code.");
        }

        const supabase = getSupabaseOrThrow();
        const { error } = await supabase.auth.signInWithOtp({
          phone,
          options: {
            shouldCreateUser: true
          }
        });

        if (error) {
          throw error;
        }

        setDraft((current) => ({ ...current, phone }));
      },
      verifySignupOtp: async (token: string) => {
        if (!draft.phone) {
          throw new Error("Send an SMS code before verifying.");
        }

        const supabase = getSupabaseOrThrow();
        const { error } = await supabase.auth.verifyOtp({
          phone: draft.phone,
          token,
          type: "sms"
        });

        if (error) {
          throw error;
        }
      },
      markLivenessVerified: () => {
        setDraft((current) => ({ ...current, verificationStatus: "verified" }));
      },
      submitProfile: async () => {
        const supabase = getSupabaseOrThrow();
        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          throw new Error("Complete phone verification before saving your profile.");
        }

        const photoUrls: string[] = [];
        for (const uri of draft.photoUris) {
          const response = await fetch(uri);
          const blob = await response.blob();
          const extension = uri.split(".").pop()?.split("?")[0] || "jpg";
          const filePath = `${user.id}/${Date.now()}-${photoUrls.length}.${extension}`;
          const { error: uploadError } = await supabase.storage
            .from(PROFILE_PHOTO_BUCKET)
            .upload(filePath, blob, {
              contentType: blob.type || "image/jpeg",
              upsert: true
            });

          if (uploadError) {
            throw uploadError;
          }

          const { data } = supabase.storage.from(PROFILE_PHOTO_BUCKET).getPublicUrl(filePath);
          photoUrls.push(data.publicUrl);
        }

        const profile: Database["public"]["Tables"]["profiles"]["Insert"] = {
          id: user.id,
          phone: draft.phone || user.phone || null,
          date_of_birth: draft.dateOfBirth,
          gender: draft.gender,
          preference: draft.preference,
          bio: draft.bio.trim() || null,
          interests: draft.interests,
          photo_urls: photoUrls,
          verification_status: draft.verificationStatus,
          onboarding_completed: true
        };

        const { error } = await supabase.from("profiles").upsert(profile, { onConflict: "id" });

        if (error) {
          throw error;
        }
      }
    }),
    [draft]
  );

  return <SignupContext.Provider value={value}>{children}</SignupContext.Provider>;
}

export function useSignup() {
  const context = useContext(SignupContext);

  if (!context) {
    throw new Error("useSignup must be used within a SignupProvider.");
  }

  return context;
}
