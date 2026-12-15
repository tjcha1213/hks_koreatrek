import type { Payment } from "./payment-schema";

export type WebsitePayment = Payment & { version: string };
export const PRIVATE_PAYMENT_FIELDS = [
  "requester",
  "recipient",
  "accountType",
  "accountNumber",
  "depositorName",
  "purpose",
  "notes",
  "reference",
] as const;
export type PrivatePaymentField = (typeof PRIVATE_PAYMENT_FIELDS)[number];
