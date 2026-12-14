"use server";
import { requireOrganizer } from "@/lib/organizer";
import { notifyNewRequest } from "@/lib/notifications";
import type { ActionState } from "./actions";
export async function sendNotificationTest(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
  } catch {
    return { error: "Organizer access required. Please sign in again." };
  }
  const result = await notifyNewRequest(
    true,
    "test",
    String(form.get("testId") || ""),
  );
  return result === "accepted"
    ? {
        success:
          "Test email accepted by Resend for all four organizers. Check each inbox and spam folder.",
      }
    : {
        error:
          "Test email could not be confirmed. Check the verified sending domain, Resend API key, and notification email settings.",
      };
}
