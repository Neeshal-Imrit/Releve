import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";

import { DEFAULT_COUNTRY_ID, getDialCode } from "@/constants/countryCodes";
import { getSupabaseOrThrow } from "@/lib/supabase";
import type { Database, Gender, Preference, VerificationStatus } from "@/types/profile";
import { formatAuthError, isPasswordReuseError } from "@/utils/authErrors";
import {
  isValidEmail,
  normalizeEmail,
  validateEmailOtp,
  validateNationalPhoneNumber,
  validatePassword
} from "@/utils/validation";

const PROFILE_PHOTO_BUCKET = "profile-photos";

export type SignupDraft = {
  countryId: string;
  nationalPhoneNumber: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: Gender | null;
  preference: Preference | null;
  verificationStatus: VerificationStatus;
  interests: string[];
  bio: string;
  photoUris: string[];
};

type SubmitProfileOptions = {
  skipOptionalDetails?: boolean;
};

type SignupContextValue = {
  draft: SignupDraft;
  updateDraft: (nextDraft: Partial<SignupDraft>) => void;
  resetDraft: () => void;
  sendSignupOtp: () => Promise<void>;
  verifySignupOtp: (token: string) => Promise<void>;
  setSignupPassword: (password: string) => Promise<void>;
  sendSignupEmailOtp: (email: string) => Promise<void>;
  verifySignupEmailOtp: (token: string) => Promise<void>;
  markLivenessVerified: () => void;
  submitProfile: (options?: SubmitProfileOptions) => Promise<void>;
};

const initialDraft: SignupDraft = {
  countryId: DEFAULT_COUNTRY_ID,
  nationalPhoneNumber: "",
  phone: "",
  email: "",
  dateOfBirth: "",
  gender: null,
  preference: null,
  verificationStatus: "pending",
  interests: [],
  bio: "",
  photoUris: []
};

const SignupContext = createContext<SignupContextValue | undefined>(undefined);

function normalizePhone(countryId: string, nationalPhoneNumber: string) {
  const digits = nationalPhoneNumber.replace(/\D/g, "");
  return `${getDialCode(countryId)}${digits}`;
}

async function assertVerifiedContactMethods() {
  const supabase = getSupabaseOrThrow();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error("Complete account verification before continuing.");
  }

  if (!user.phone_confirmed_at) {
    throw new Error("Verify your phone number before continuing.");
  }

  if (!user.email_confirmed_at || !user.email) {
    throw new Error("Verify your email address before continuing.");
  }

  return user;
}

export function SignupProvider({ children }: PropsWithChildren) {
  const [draft, setDraft] = useState<SignupDraft>(initialDraft);

  const value = useMemo<SignupContextValue>(
    () => ({
      draft,
      updateDraft: (nextDraft) => {
        setDraft((current) => {
          const next = { ...current, ...nextDraft };

          if (nextDraft.countryId !== undefined || nextDraft.nationalPhoneNumber !== undefined) {
            next.phone = normalizePhone(next.countryId, next.nationalPhoneNumber);
          }

          return next;
        });
      },
      resetDraft: () => {
        setDraft(initialDraft);
      },
      sendSignupOtp: async () => {
        const phoneError = validateNationalPhoneNumber(draft.nationalPhoneNumber);
        if (phoneError) {
          throw new Error(phoneError);
        }

        const phone = normalizePhone(draft.countryId, draft.nationalPhoneNumber);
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
          throw new Error(formatAuthError(error, "Unable to send verification code."));
        }

        setDraft((current) => ({ ...current, phone }));
      },
      verifySignupOtp: async (token: string) => {
        if (!draft.phone) {
          throw new Error("Send an SMS code before verifying.");
        }

        if (!/^\d{4,8}$/.test(token.trim())) {
          throw new Error("Enter the SMS verification code.");
        }

        const supabase = getSupabaseOrThrow();
        const { error } = await supabase.auth.verifyOtp({
          phone: draft.phone,
          token: token.trim(),
          type: "sms"
        });

        if (error) {
          throw new Error(formatAuthError(error, "Unable to verify phone code."));
        }

        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user?.phone_confirmed_at) {
          throw new Error("Phone verification is still pending.");
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.onboarding_completed) {
          await supabase.auth.signOut();
          throw new Error("An account with this phone number already exists. Sign in instead.");
        }
      },
      setSignupPassword: async (password: string) => {
        const passwordError = validatePassword(password);
        if (passwordError) {
          throw new Error(passwordError);
        }

        const supabase = getSupabaseOrThrow();
        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user?.phone_confirmed_at) {
          throw new Error("Verify your phone before creating a password.");
        }

        const { error } = await supabase.auth.updateUser({ password });

        if (!error) {
          return;
        }

        if (isPasswordReuseError(error)) {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            phone: draft.phone,
            password
          });

          if (!signInError) {
            return;
          }

          throw new Error(formatAuthError(error, "Unable to save password."));
        }

        throw new Error(formatAuthError(error, "Unable to save password."));
      },
      sendSignupEmailOtp: async (email: string) => {
        const normalizedEmail = normalizeEmail(email);

        if (!isValidEmail(normalizedEmail)) {
          throw new Error("Enter a valid email address.");
        }

        const supabase = getSupabaseOrThrow();
        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user?.phone_confirmed_at) {
          throw new Error("Verify your phone before adding an email.");
        }

        const { error } = await supabase.auth.updateUser({ email: normalizedEmail });

        if (error) {
          throw new Error(formatAuthError(error, "Unable to send email verification code."));
        }

        setDraft((current) => ({ ...current, email: normalizedEmail }));
      },
      verifySignupEmailOtp: async (token: string) => {
        if (!draft.email) {
          throw new Error("Enter your email before verifying.");
        }

        const otpError = validateEmailOtp(token);
        if (otpError) {
          throw new Error(otpError);
        }

        const supabase = getSupabaseOrThrow();
        const { error } = await supabase.auth.verifyOtp({
          email: draft.email,
          token: token.trim(),
          type: "email_change"
        });

        if (error) {
          throw new Error(formatAuthError(error, "Unable to verify email code."));
        }

        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user?.email_confirmed_at || user.email?.toLowerCase() !== draft.email) {
          throw new Error("Email verification is still pending. Enter the latest code.");
        }
      },
      markLivenessVerified: () => {
        setDraft((current) => ({ ...current, verificationStatus: "verified" }));
      },
      submitProfile: async (options?: SubmitProfileOptions) => {
        const supabase = getSupabaseOrThrow();
        const user = await assertVerifiedContactMethods();
        const skipOptionalDetails = options?.skipOptionalDetails ?? false;

        const photoUrls: string[] = [];
        if (!skipOptionalDetails) {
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
        }

        const profile: Database["public"]["Tables"]["profiles"]["Insert"] = {
          id: user.id,
          phone: draft.phone || user.phone || null,
          email: user.email?.toLowerCase() ?? draft.email,
          date_of_birth: draft.dateOfBirth,
          gender: draft.gender,
          preference: draft.preference,
          bio: skipOptionalDetails ? null : draft.bio.trim() || null,
          interests: skipOptionalDetails ? [] : draft.interests,
          photo_urls: photoUrls,
          verification_status: draft.verificationStatus,
          onboarding_completed: true
        };

        const { error } = await supabase.from("profiles").upsert(profile, { onConflict: "id" });

        if (error) {
          throw new Error(formatAuthError(error, "Unable to save profile."));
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
