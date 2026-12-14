"use server";
import { notifyNewRequest, notificationNotice } from "@/lib/notifications";
import { revalidatePath } from "next/cache";
import { requireOrganizer } from "@/lib/organizer";
import { logisticsSchema } from "@/lib/logistics";
import { saveLogistics, changeLogisticsLog } from "@/lib/logistics-store";
import type { ActionState } from "./actions";
export async function saveLogisticsAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  let created = false;
  const id = String(form.get("id") || "");
  try {
    await requireOrganizer();
    const parsed = logisticsSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    created = await saveLogistics(
      parsed.data,
      String(form.get("id") || ""),
      String(form.get("updateId") || ""),
      String(form.get("version") || ""),
    );
  } catch {
    return {
      error:
        "Could not confirm this logistics update. Refresh and check the log before retrying; another organizer may have changed it.",
    };
  }
  revalidatePath("/organizers");
  const notice = notificationNotice(
    await notifyNewRequest(created, "logistics", id),
  );
  return { success: "Logistics saved.", notice };
}

export async function editLogisticsAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
    const parsed = logisticsSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    await changeLogisticsLog(
      String(form.get("updateId") || ""),
      String(form.get("version") || ""),
      parsed.data,
    );
  } catch {
    return {
      error:
        "Could not edit this log. Refresh and check the latest entry before retrying.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Log updated in Google Sheets." };
}
export async function deleteLogisticsAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
    if (form.get("confirmed") !== "yes")
      return { error: "Confirm deletion first." };
    await changeLogisticsLog(
      String(form.get("updateId") || ""),
      String(form.get("version") || ""),
    );
  } catch {
    return {
      error:
        "Could not delete this log. Refresh and check the latest entry before retrying.",
    };
  }
  revalidatePath("/organizers");
  return { success: "Log deleted from Google Sheets." };
}
