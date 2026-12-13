"use server";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { paymentSchema } from "@/lib/payment-schema";
import { appendPayment, verifyPayment } from "@/lib/sheets";
import { requireOrganizer } from "@/lib/organizer";
export async function login() {
  await signIn("google", { redirectTo: "/organizers" });
}
export async function logout() {
  await signOut({ redirectTo: "/" });
}
export async function addPayment(
  _state: { error?: string; success?: string },
  form: FormData,
): Promise<{ error?: string; success?: string }> {
  try {
    await requireOrganizer();
  } catch {
    return { error: "Organizer access required. Please sign in again." };
  }
  const parsed = paymentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    await appendPayment(parsed.data);
  } catch {
    return {
      error:
        "Could not confirm the save. Check the sheet before retrying to avoid a duplicate entry.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Payment saved to Google Sheets. Awaiting verification." };
}
export async function verify(
  _state: { error?: string; success?: string },
  form: FormData,
): Promise<{ error?: string; success?: string }> {
  const id = form.get("id");
  if (typeof id !== "string" || !id) return { error: "Invalid payment." };
  try {
    await verifyPayment(id);
  } catch {
    return {
      error:
        "Verification could not be confirmed. Refresh and check the sheet.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Verified" };
}
