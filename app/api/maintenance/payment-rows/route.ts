import { timingSafeEqual } from "node:crypto";
import { diagnoseInvalidPaymentRows } from "@/lib/sheets";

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
  return Response.json({ invalidRows: await diagnoseInvalidPaymentRows() });
}
