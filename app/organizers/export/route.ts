import { websitePayment } from "@/lib/payment-privacy";
import { requireOrganizer } from "@/lib/organizer";
import { getPaymentLog } from "@/lib/sheets";
import { exportPaymentCsv } from "@/lib/payment-export";
export const dynamic = "force-dynamic";
const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};
export async function GET() {
  try {
    await requireOrganizer();
  } catch {
    return Response.json(
      {
        error:
          "Sign in with an approved organizer account to download payment logs.",
      },
      { status: 401, headers: privateHeaders },
    );
  }
  try {
    const { payments } = await getPaymentLog();
    return new Response(exportPaymentCsv(payments.map(websitePayment)), {
      headers: {
        ...privateHeaders,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="korea-trek-payment-logs-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch {
    return Response.json(
      {
        error:
          "The current payment log could not be loaded from Google Sheets. No download was generated. Please retry after checking the connection.",
      },
      { status: 503, headers: privateHeaders },
    );
  }
}
