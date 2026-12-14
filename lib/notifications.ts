import { z } from "zod";
import type { PaymentInput } from "./payment-schema";

export type PaymentNotificationSummary = Pick<
  PaymentInput,
  | "requester"
  | "recipient"
  | "purpose"
  | "amountUSD"
  | "amountKRW"
  | "requestedOn"
  | "dueDate"
  | "notes"
>;

function paymentSummaryText(payment: PaymentNotificationSummary) {
  const amount = (value: number, currency: string) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: currency === "USD" ? 2 : 0,
      maximumFractionDigits: currency === "USD" ? 2 : 0,
    }).format(value) + ` ${currency}`;
  const amounts = [
    payment.amountUSD !== null ? amount(payment.amountUSD, "USD") : "",
    payment.amountKRW !== null ? amount(payment.amountKRW, "KRW") : "",
  ].filter(Boolean);
  return [
    "Payment request summary",
    `Requester: ${payment.requester}`,
    `Recipient: ${payment.recipient}`,
    `Purpose: ${payment.purpose}`,
    `Amount: ${amounts.join(" + ")}`,
    `Date requested: ${payment.requestedOn || "Not specified"}`,
    `Due date: ${payment.dueDate || "Not specified"}`,
    "Status: Awaiting payment",
    ...(payment.notes ? [`Notes: ${payment.notes}`] : []),
  ].join("\n");
}

export type NotificationKind = "payment" | "logistics" | "test";
export type NotificationConfig = {
  apiKey: string;
  from: string;
  recipients: string[];
};
export function notificationConfig(
  env: Record<string, string | undefined> = process.env,
): NotificationConfig {
  const apiKey = env.RESEND_API_KEY?.trim() || "";
  if (!apiKey.startsWith("re_"))
    throw new Error("RESEND_API_KEY is missing or invalid.");
  const from = env.NOTIFICATION_FROM?.trim() || "";
  const sender = /^(?:[^<>\r\n]+<([^<>\r\n]+)>|([^<>\r\n]+))$/.exec(from);
  if (!sender || !z.email().safeParse(sender[1] || sender[2]).success)
    throw new Error(
      "NOTIFICATION_FROM must contain a valid sender email address.",
    );
  const recipients = [
    ...new Set(
      (env.NOTIFICATION_EMAILS || "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  ].sort();
  if (
    recipients.length !== 4 ||
    recipients.some((email) => !z.email().safeParse(email).success)
  )
    throw new Error(
      "NOTIFICATION_EMAILS must contain four distinct email addresses separated by commas.",
    );
  return { apiKey, from, recipients };
}
export function notificationMessage(
  kind: NotificationKind,
  id: string,
  payment?: PaymentNotificationSummary,
) {
  z.uuid().parse(id);
  const subject =
    kind === "payment"
      ? "HKS Korea Trek: New payment request"
      : kind === "logistics"
        ? "HKS Korea Trek: New logistics item"
        : "HKS Korea Trek: Notification test";
  const url =
    "https://www.hkskoreatrek.com/organizers" +
    (kind === "logistics" ? "?view=logistics" : "");
  const text =
    (kind === "test"
      ? "This is a test of organizer email notifications. No payment or logistics record has been created."
      : kind === "payment"
        ? "A new payment request has been saved to the organizer portal."
        : "A new logistics item has been saved to the organizer portal.") +
    (kind === "payment" && payment
      ? `\n\n${paymentSummaryText(payment)}`
      : "") +
    `\n\nOpen the organizer portal to review it:\n${url}\n\nReference: ${id}\n\nPlease respond through the organizer portal. This sending address is not monitored.`;
  return { subject, text };
}
export type NotificationResult = "skipped" | "accepted" | "failed";
export async function notifyNewRequest(
  created: boolean,
  kind: NotificationKind,
  id: string,
  options: {
    payment?: PaymentNotificationSummary;
    config?: () => NotificationConfig;
    fetcher?: typeof fetch;
    pause?: (ms: number) => Promise<void>;
  } = {},
): Promise<NotificationResult> {
  if (!created) return "skipped";
  try {
    const config = (options.config || notificationConfig)();
    const payload = JSON.stringify({
      from: config.from,
      to: config.recipients,
      ...notificationMessage(kind, id, options.payment),
    });
    const fetcher = options.fetcher || fetch;
    const pause =
      options.pause ||
      ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetcher("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": `hks-trek/${kind}/${id}`,
          },
          body: payload,
          signal: AbortSignal.timeout(5000),
        });
        if (response.ok) {
          const data = await response.json();
          return typeof data.id === "string" && data.id ? "accepted" : "failed";
        }
        if (response.status !== 429 && response.status < 500) return "failed";
      } catch {
        /* Network/timeout retries reuse the same provider idempotency key. */
      }
      if (attempt < 2) await pause(500 * (attempt + 1));
    }
  } catch {
    /* Email failure must never turn a saved request into a failed save. */
  }
  return "failed";
}
export function notificationNotice(result: NotificationResult) {
  if (result === "accepted")
    return "Email notifications submitted to all four organizers.";
  if (result === "failed")
    return "Your request was saved, but notification emails could not be confirmed. Please notify the organizers directly; do not submit the request again.";
  return undefined;
}
