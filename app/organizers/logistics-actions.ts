"use server";
import { revalidatePath } from "next/cache";
import { requireOrganizer } from "@/lib/organizer";
import { logisticsSchema } from "@/lib/logistics";
import { saveLogistics } from "@/lib/logistics-store";
import type { ActionState } from "./actions";
export async function saveLogisticsAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireOrganizer();
    const parsed = logisticsSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    await saveLogistics(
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
  return { success: "Logistics saved." };
}
