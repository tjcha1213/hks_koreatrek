export function isOrganizer(
  email: string | null | undefined,
  list = process.env.ORGANIZER_EMAILS || "",
) {
  return (
    !!email &&
    list
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
      .includes(email.toLowerCase())
  );
}
export function authConfigured() {
  return !!(
    process.env.AUTH_SECRET &&
    process.env.AUTH_GOOGLE_ID &&
    process.env.AUTH_GOOGLE_SECRET &&
    process.env.ORGANIZER_EMAILS
  );
}
