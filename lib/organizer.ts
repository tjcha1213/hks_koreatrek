import { auth } from "@/auth";
import { isOrganizer, authConfigured } from "./access";
export async function requireOrganizer() {
  if (!authConfigured()) throw new Error("Organizer access is not configured.");
  const session = await auth();
  if (!isOrganizer(session?.user?.email))
    throw new Error("Organizer access required.");
  return session!.user!.email!;
}
