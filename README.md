# Révéle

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
      password.tsx
      email.tsx
      email-otp.tsx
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
3. Configure Supabase Auth:
   - Enable **Phone** provider (SMS OTP + password sign-in).
   - Enable **Email** provider and require email confirmation.
   - Open **Authentication → Email Templates → Change email address**.
   - Replace the template body with `supabase/email-change-otp-template.html` so the email includes `{{ .Token }}` instead of only a magic link.
   - Under **Authentication → Providers → Email**, set **Email OTP length** to `6` to match the app.
   - Set the subject to something like `Your Révéle email verification code`.
4. Configure **Resend** custom SMTP in Supabase:
   - In [Resend](https://resend.com), add and verify your domain (SPF + DKIM DNS records).
   - Create an API key.
   - In Supabase: **Authentication → Emails → SMTP Settings → Enable Custom SMTP**.
   - Host `smtp.resend.com`, Port `465`, Username `resend`, Password = your Resend API key.
   - Sender email: `noreply@yourdomain.com` (must use your verified domain).
   - Sender name: `Révéle`.
   - Save, then raise the email rate limit under **Authentication → Rate Limits** if needed.
5. Add environment variables:

```sh
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_LAUNCH_DATE=2026-09-01
```

6. Start the app:

```sh
npm install
npm run start
```

## Notes

- Supabase sessions are persisted with an encrypted `LargeSecureStore` adapter (AES key in `expo-secure-store`, session in AsyncStorage) in `src/lib/supabase.ts`.
- Signup requires a unique, verified phone (SMS OTP) and a unique, verified email (email OTP) before onboarding can finish.
- Signup then requires a password via `supabase.auth.updateUser({ password })`.
- Sign-in uses `supabase.auth.signInWithPassword({ email, password })`.
- Phone and email uniqueness are enforced by Supabase Auth and mirrored with unique constraints on `public.profiles`.
- Supabase hashes passwords server-side with bcrypt in `auth.users.encrypted_password`; the app never stores raw passwords.
- Phone signup writes extended profile data to `public.profiles`.
- The liveness screen is intentionally stubbed behind a clear handler boundary for camera/provider integration.
- Profile photos are selected with `expo-image-picker` and uploaded to the `profile-photos` Supabase Storage bucket.
- OAuth readiness is included through `expo-auth-session` in `src/lib/oauth.ts`.
