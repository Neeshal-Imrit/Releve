export type Gender = "woman" | "man" | "non_binary" | "self_describe" | "prefer_not_to_say";

export type Preference = "women" | "men" | "everyone";

export type VerificationStatus = "pending" | "verified" | "rejected";

export type Profile = {
  id: string;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  gender: Gender | null;
  preference: Preference | null;
  bio: string | null;
  interests: string[];
  photo_urls: string[];
  verification_status: VerificationStatus;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | "phone"
    | "email"
    | "date_of_birth"
    | "gender"
    | "preference"
    | "bio"
    | "interests"
    | "photo_urls"
    | "verification_status"
    | "onboarding_completed"
  >
>;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          phone?: string | null;
          email?: string | null;
          date_of_birth?: string | null;
          gender?: Gender | null;
          preference?: Preference | null;
          bio?: string | null;
          interests?: string[];
          photo_urls?: string[];
          verification_status?: VerificationStatus;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: ProfileUpdate;
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      gender: Gender;
      preference: Preference;
      verification_status: VerificationStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
