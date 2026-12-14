import {
  type Payment,
  type PaymentStatus,
  summarizePayments,
} from "./payment-schema";
export type DashboardFilter = "All" | PaymentStatus | "Overdue";
export type PaymentSort = "sheet" | "newest" | "due" | "usd" | "krw";
export function koreaDate(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function paymentRequestDate(
  payment: Pick<Payment, "createdAt" | "recordedBy">,
) {
  // Template initialization records import time, not the original request date.
  if (!payment.createdAt || payment.recordedBy.startsWith("Imported by "))
    return "";
  const date = new Date(payment.createdAt);
  return Number.isNaN(date.getTime()) ? "" : koreaDate(date);
}
export function isOverdue(p: Payment, today: string) {
  return p.status === "Requested" && !!p.dueDate && p.dueDate < today;
}
export function dashboardSummary(payments: Payment[], today: string) {
  const requested = payments.filter((p) => p.status === "Requested"),
    review = payments.filter((p) => p.status === "Completed"),
    verified = payments.filter((p) => p.status === "Verified");
  return {
    total: payments.length,
    requested: requested.length,
    review: review.length,
    verified: verified.length,
    overdue: payments.filter((p) => isOverdue(p, today)).length,
    allAmounts: summarizePayments(payments).all,
    requestedAmounts: summarizePayments(requested).all,
    reviewAmounts: summarizePayments(review).all,
    verifiedAmounts: summarizePayments(verified).all,
  };
}
export function filterPayments(
  payments: Payment[],
  options: {
    status: DashboardFilter;
    query: string;
    currency: string;
    sort: PaymentSort;
    today: string;
  },
) {
  const query = options.query.trim().toLowerCase();
  return payments
    .filter(
      (p) =>
        (options.status === "All" ||
          (options.status === "Overdue"
            ? isOverdue(p, options.today)
            : p.status === options.status)) &&
        (options.currency === "All" ||
          (options.currency === "USD"
            ? p.amountUSD !== null
            : p.amountKRW !== null)) &&
        [p.requester, p.recipient, p.purpose, p.accountType, p.reference]
          .join(" ")
          .toLowerCase()
          .includes(query),
    )
    .sort((a, b) => {
      if (options.sort === "sheet")
        return (
          (a.rowNumber ?? Number.MAX_SAFE_INTEGER) -
            (b.rowNumber ?? Number.MAX_SAFE_INTEGER) ||
          a.createdAt.localeCompare(b.createdAt)
        );
      if (options.sort === "due")
        return (a.dueDate || "9999-12-31").localeCompare(
          b.dueDate || "9999-12-31",
        );
      if (options.sort === "usd")
        return (b.amountUSD ?? -1) - (a.amountUSD ?? -1);
      if (options.sort === "krw")
        return (b.amountKRW ?? -1) - (a.amountKRW ?? -1);
      return (
        b.createdAt.localeCompare(a.createdAt) ||
        (b.rowNumber ?? 0) - (a.rowNumber ?? 0)
      );
    });
}
