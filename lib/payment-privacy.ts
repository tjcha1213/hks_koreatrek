import { createHash } from "node:crypto";
import { paymentSchema, paymentVersion, type Payment } from "./payment-schema";
import {
  PRIVATE_PAYMENT_FIELDS,
  type PrivatePaymentField,
  type WebsitePayment,
} from "./payment-view";

export function maskName(value: string) {
  return value
    .trim()
    .split(/\s+/u)
    .filter(Boolean)
    .map((word) => `${Array.from(word)[0]}***`)
    .join(" ");
}
export function maskAccount(value: string) {
  const first = value.match(/[\p{L}\p{N}]/u)?.[0];
  return first ? `${first}*******` : value ? "••••••••" : "";
}
export function websitePaymentVersion(payment: Payment) {
  return createHash("sha256").update(paymentVersion(payment)).digest("hex");
}
export function websitePayment(payment: Payment): WebsitePayment {
  // Sanitize before passing props to client components, including hidden fields.
  return {
    ...payment,
    requester: maskName(payment.requester),
    recipient: maskName(payment.recipient),
    depositorName: maskName(payment.depositorName),
    accountNumber: maskAccount(payment.accountNumber),
    accountType: maskName(payment.accountType),
    reference: payment.reference ? "••••" : "",
    recordedBy: payment.recordedBy
      ? `${Array.from(payment.recordedBy.replace(/^Imported by /, ""))[0]}***`
      : "",
    completedBy: payment.completedBy
      ? `${Array.from(payment.completedBy)[0]}***`
      : "",
    verifiedBy: payment.verifiedBy
      ? `${Array.from(payment.verifiedBy)[0]}***`
      : "",
    version: websitePaymentVersion(payment),
  };
}
export function resolveWebsitePayment(
  payments: Payment[],
  id: string,
  version: string,
) {
  const payment = payments.find((p) => p.id === id);
  if (!payment || websitePaymentVersion(payment) !== version)
    throw new Error("Payment changed. Refresh before editing.");
  return payment;
}
export function mergeWebsitePayment(
  payment: Payment,
  values: Record<string, unknown>,
  changed: string[],
) {
  if (
    !changed.every((key) =>
      PRIVATE_PAYMENT_FIELDS.includes(key as PrivatePaymentField),
    )
  )
    throw new Error("Invalid edited fields.");
  const input = { ...values };
  for (const key of PRIVATE_PAYMENT_FIELDS) {
    if (!changed.includes(key)) input[key] = payment[key];
  }
  return paymentSchema.parse(input);
}
