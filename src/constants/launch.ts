export const APP_NAME = "Révéle";

export const LAUNCH_DATE_ISO = process.env.EXPO_PUBLIC_LAUNCH_DATE ?? "2026-09-01";

export function getLaunchDateLabel() {
  const [year, month, day] = LAUNCH_DATE_ISO.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);

  if (Number.isNaN(date.getTime())) {
    return LAUNCH_DATE_ISO;
  }

  return date.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
