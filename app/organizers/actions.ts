"use server";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { koreaDate } from "@/lib/payment-dashboard";
import { paymentSchema, validDate } from "@/lib/payment-schema";
import {
  appendPayment,
  editPayment,
  deletePayment,
  completePayment,
  completePaymentToday,
  initializePaymentLog,
  verifyPayment,
} from "@/lib/sheets";
import { notifyNewRequest, notificationNotice } from "@/lib/notifications";
import { requireOrganizer } from "@/lib/organizer";
export type ActionState = { error?: string; success?: string; notice?: string };
export async function login() {
  await signIn("google", { redirectTo: "/organizers" });
}
export async function logout() {
  await signOut({ redirectTo: "/" });
}
export async function initialize(_state: ActionState): Promise<ActionState> {
  try {
    await initializePaymentLog();
  } catch {
    return {
      error:
        "Could not initialize the template. Check the headers and confirm R:Y is empty. No source data should be moved.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Template connected. Payment requests are ready." };
}
export async function addPayment(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
  } catch {
    return { error: "Organizer access required. Please sign in again." };
  }
  const values = Object.fromEntries(form);
  const parsed = paymentSchema.safeParse({
    ...values,
    requestedOn: values.requestedOn ?? koreaDate(new Date()),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const id = String(form.get("requestId") || "");
  const completedOn = String(form.get("completedOn") || "");
  if (completedOn && !validDate(completedOn))
    return { error: "Enter a valid completion date." };
  if (!validDate(parsed.data.requestedOn))
    return { error: "Enter a valid request date." };
  let created = false;
  try {
    created = await appendPayment(parsed.data, id, completedOn);
  } catch {
    return {
      error:
        "Save could not be confirmed. Check the sheet, then retry this same form if needed. Do not start a second request.",
    };
  }
  revalidatePath("/organizers");
  const notice = notificationNotice(
    await notifyNewRequest(created, "payment", id),
  );
  return { success: "Payment request saved to Google Sheets.", notice };
}
export async function complete(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  const id = String(form.get("id") || ""),
    date = String(form.get("completedOn") || ""),
    reference = String(form.get("reference") || "").trim();
  if (!id || !validDate(date))
    return { error: "Enter a valid completion date." };
  try {
    await completePayment(id, date, reference);
  } catch {
    return {
      error:
        "Completion could not be confirmed. Refresh and check the sheet before retrying.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Payment marked completed. It is ready for verification." };
}
export async function verify(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  const id = String(form.get("id") || "");
  if (!id) return { error: "Invalid request." };
  try {
    await verifyPayment(id);
  } catch {
    return {
      error:
        "Verification failed. A completed payment and completion date are required. Refresh and check the sheet.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Payment verified." };
}

export async function edit(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
    const parsed = paymentSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    await editPayment(
      String(form.get("requestId") || ""),
      String(form.get("version") || ""),
      parsed.data,
      String(form.get("completedOn") || ""),
    );
  } catch {
    return {
      error:
        "Could not save changes. Refresh and check the sheet before retrying; this payment may have changed.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Payment updated in Google Sheets." };
}
export async function remove(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
    const id = String(form.get("id") || "");
    if (!id || form.get("confirmed") !== "yes")
      return { error: "Confirm deletion first." };
    await deletePayment(id, String(form.get("version") || ""));
  } catch {
    return {
      error:
        "Could not delete payment. Refresh and check the sheet before retrying; this payment may have changed.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Payment deleted from Google Sheets." };
}

export async function completeToday(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await completePaymentToday(String(form.get("id") || ""));
  } catch {
    return {
      error:
        "Completion could not be confirmed. Refresh and check the sheet before retrying.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Completed" };
}
