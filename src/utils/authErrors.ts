type AuthLikeError = {
  message?: string;
  code?: string;
};

function getAuthErrorMessage(error: unknown, fallback: string) {
  if (!error || typeof error !== "object") {
    return fallback;
  }

  return (error as AuthLikeError).message ?? fallback;
}

export function isPasswordReuseError(error: unknown) {
  const message = getAuthErrorMessage(error, "").toLowerCase();
  return (
    message.includes("different from the old password") ||
    message.includes("different from your old password") ||
    message.includes("same as the old password")
  );
}

export function isCurrentPasswordRequiredError(error: unknown) {
  const message = getAuthErrorMessage(error, "").toLowerCase();
  return message.includes("current password") || message.includes("current_password");
}

export function formatAuthError(error: unknown, fallback = "Something went wrong.") {
  if (!error || typeof error !== "object") {
    return fallback;
  }

  const authError = error as AuthLikeError;
  const message = authError.message ?? fallback;
  const lower = message.toLowerCase();
  const code = authError.code?.toLowerCase() ?? "";

  if (
    code.includes("user_already_exists") ||
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("already in use") ||
    lower.includes("duplicate")
  ) {
    return "This phone number or email is already linked to an account.";
  }

  if (isPasswordReuseError(error)) {
    return "This phone number already has a password from a previous signup attempt. Sign in with that password, or delete the user in Supabase Authentication → Users and try again.";
  }

  if (isCurrentPasswordRequiredError(error)) {
    return "Supabase is requiring the current password to change it. Turn off “Require current password” under Authentication → Providers → Email, or sign in instead of creating a new account.";
  }

  if (lower.includes("invalid login credentials")) {
    return "Invalid email address or password.";
  }

  return message;
}
