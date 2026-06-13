export const LEGAL_AGE = 18;
const MAX_BIRTHDATE_AGE = 100;

export const MIN_PASSWORD_LENGTH = 8;
export const MIN_NATIONAL_PHONE_DIGITS = 7;
export const EMAIL_OTP_LENGTH = 6;

export function formatDateOfBirthInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 4) {
    return digits;
  }

  if (digits.length <= 6) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }

  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function validateNationalPhoneNumber(nationalPhoneNumber: string) {
  const digits = nationalPhoneNumber.replace(/\D/g, "");

  if (digits.length < MIN_NATIONAL_PHONE_DIGITS) {
    return `Enter at least ${MIN_NATIONAL_PHONE_DIGITS} digits for your phone number.`;
  }

  return null;
}

export function validatePassword(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }

  return null;
}

export function validateEmailOtp(token: string) {
  const trimmed = token.trim();

  if (!new RegExp(`^\\d{${EMAIL_OTP_LENGTH}}$`).test(trimmed)) {
    return `Enter the ${EMAIL_OTP_LENGTH}-digit code from your email.`;
  }

  return null;
}

export function validatePasswordConfirmation(password: string, confirmPassword: string) {
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return null;
}

export function getLatestAllowedBirthDate() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setFullYear(date.getFullYear() - LEGAL_AGE);
  return date;
}

export function getEarliestAllowedBirthDate() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setFullYear(date.getFullYear() - MAX_BIRTHDATE_AGE);
  return date;
}

export function formatDateToIso(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(value: string) {
  if (!isValidIsoDate(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatDateOfBirthDisplay(isoDate: string) {
  const parsed = parseIsoDate(isoDate);

  if (!parsed) {
    return isoDate;
  }

  return parsed.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

export function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function isAtLeastLegalAge(dateOfBirth: string) {
  if (!isValidIsoDate(dateOfBirth)) {
    return false;
  }

  const today = new Date();
  const birthDate = new Date(`${dateOfBirth}T00:00:00.000Z`);
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const monthDelta = today.getUTCMonth() - birthDate.getUTCMonth();
  const dayDelta = today.getUTCDate() - birthDate.getUTCDate();

  if (monthDelta < 0 || (monthDelta === 0 && dayDelta < 0)) {
    age -= 1;
  }

  return age >= LEGAL_AGE;
}
