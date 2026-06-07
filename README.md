# Rélévé

Premium Expo Router authentication and onboarding flow for a React Native mobile app using Supabase Auth,
Supabase Database, `expo-secure-store`, and strict TypeScript.

## App structure

```text
app/
  _layout.tsx
  (auth)/
    _layout.tsx
    index.tsx
    signin.tsx
    signup/
      _layout.tsx
      phone.tsx
      otp.tsx
      liveness.tsx
      demographics.tsx
      preferences.tsx
      profile.tsx
src/
  components/auth/AuthUI.tsx
  constants/theme.ts
  context/AuthContext.tsx
  context/SignupContext.tsx
  lib/oauth.ts
  lib/supabase.ts
  types/profile.ts
  utils/validation.ts
supabase/
  schema.sql
```

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Configure phone authentication in Supabase Auth.
4. Add environment variables:

```sh
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. Start the app:

```sh
npm install
npm run start
```

## Notes

- Supabase sessions are persisted through `expo-secure-store` in `src/lib/supabase.ts`.
- Phone signup uses Supabase SMS OTP and writes extended profile data to `public.profiles`.
- The liveness screen is intentionally stubbed behind a clear handler boundary for camera/provider integration.
- Profile photos are selected with `expo-image-picker` and uploaded to the `profile-photos` Supabase Storage bucket.
- OAuth readiness is included through `expo-auth-session` in `src/lib/oauth.ts`.
