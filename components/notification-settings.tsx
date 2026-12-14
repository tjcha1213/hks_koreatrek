"use client";
import { useActionState, useEffect, useState } from "react";
import { useT } from "./language-provider";
import { sendNotificationTest } from "@/app/organizers/notification-actions";
export function NotificationSettings({ configured }: { configured: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState(sendNotificationTest, {});
  const [id, setId] = useState("");
  useEffect(() => setId(crypto.randomUUID()), []);
  return (
    <details className="dashboard-template">
      <summary>{t("Email notifications")}</summary>
      <p>
        {t(
          configured
            ? "New payment requests and new logistics items notify the four organizers. Edits, status changes, and follow-up logs do not send emails."
            : "Email notifications need configuration. Requests can still be saved.",
        )}
      </p>
      <form action={action}>
        <input type="hidden" name="testId" value={id} />
        <button
          className="button secondary"
          disabled={!configured || !id || pending || !!state.success}
        >
          {t(pending ? "Sending…" : "Send test email to all four organizers")}
        </button>
        <p role="status" className={state.error ? "error" : "success"}>
          {t(state.error || state.success)}
        </p>
      </form>
    </details>
  );
}
