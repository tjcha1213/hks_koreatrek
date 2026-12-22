import { timingSafeEqual } from "node:crypto";
import {
  applyConfirmedPaymentRepairs,
  diagnoseInvalidPaymentRows,
  fillMissingPaymentAccountTypes,
  removeAmountlessPaymentRow11,
} from "@/lib/sheets";

export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const expected = process.env.PAYMENT_MAINTENANCE_TOKEN;
  const supplied = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  return (
    expectedBytes.length === suppliedBytes.length &&
    timingSafeEqual(expectedBytes, suppliedBytes)
  );
}

export async function POST(request: Request) {
  if (!authorized(request)) return new Response("Not found", { status: 404 });
  const body = await request.json().catch(() => null);
  return Response.json(
    body?.action === "remove-amountless-row-11"
      ? await removeAmountlessPaymentRow11()
      : body?.action === "apply-confirmed-repairs"
        ? await applyConfirmedPaymentRepairs()
        : body?.action === "fill-missing-account-types"
          ? await fillMissingPaymentAccountTypes()
          : await diagnoseInvalidPaymentRows(),
  );
}
