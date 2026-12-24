import { websitePayment } from "@/lib/payment-privacy";
import { NotificationSettings } from "@/components/notification-settings";
import { notificationConfig } from "@/lib/notifications";
import { LogisticsDashboard } from "@/components/logistics-dashboard";
import { getLogisticsLog } from "@/lib/logistics-store";
import { getTranslator } from "@/lib/i18n-server";
import Link from "next/link";
import { LockKeyhole, ExternalLink } from "lucide-react";
import { auth } from "@/auth";
import { SiteHeader } from "@/components/site-header";
import { authConfigured, isOrganizer } from "@/lib/access";
import { getPaymentLog, sheetsConfigured } from "@/lib/sheets";
import { login, logout } from "./actions";
import { InitializeButton } from "@/components/payment-form";
import { PaymentDashboard } from "@/components/payment-dashboard";
import { koreaDate } from "@/lib/payment-dashboard";
import { paymentLoadDiagnostic } from "@/lib/payment-diagnostics";
export const dynamic = "force-dynamic";
export default async function Organizers({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    view?: string;
  }>;
}) {
  const t = await getTranslator();
  const configured = authConfigured(),
    session = configured ? await auth() : null,
    allowed = isOrganizer(session?.user?.email);
  const { error, view } = await searchParams;
  let notificationsConfigured = false;
  if (allowed) {
    try {
      notificationConfig();
      notificationsConfigured = true;
    } catch {}
  }
  return (
    <>
      <SiteHeader />
      <main className="portal">
        {!allowed ? (
          <div className="login-panel">
            <LockKeyhole size={25} />
            <h1>{t("A space for the team.")}</h1>
            <p>
              {t(
                "Manage trek expenses and reimbursement requests using the Payment Request template. Access is restricted to approved organizers.",
              )}
            </p>
            {error && (
              <p className="alert">
                {t(
                  "Sign-in was unsuccessful. Use an approved organizer Google account.",
                )}
              </p>
            )}
            {configured ? (
              <form action={login}>
                <button className="button">
                  {t("Continue with Google ")}
                  <span>{t("↗")}</span>
                </button>
              </form>
            ) : (
              <div className="alert">
                {t(
                  "Organizer sign-in is not yet configured. The portal remains locked until setup is complete.",
                )}
              </div>
            )}
            <p className="subtle">
              {t("Looking for trip information?")}
              {t(" ")}
              <Link href="/">{t("Visit the participant hub →")}</Link>
            </p>
          </div>
        ) : (
          <>
            <div className="portal-top">
              <div>
                <span className="eyebrow">
                  {t("KOREA TREK 2027 · ORGANIZER WORKSPACE")}
                </span>
                <h2>
                  {t(view === "logistics" ? "Logistics" : "Payment dashboard")}
                </h2>
                <span className="subtle">
                  {t("Signed in as ")}
                  {session!.user!.email}
                </span>
              </div>
              <div className="ledger-actions">
                {process.env.GOOGLE_SHEET_ID && (
                  <a
                    className="button"
                    href={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(process.env.GOOGLE_SHEET_ID)}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("Open Google Sheet")}{" "}
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                )}
                <form action={logout}>
                  <button className="button secondary">{t("Sign out")}</button>
                </form>
              </div>
            </div>
            <nav className="portal-tabs">
              <Link
                href="/organizers"
                aria-current={view !== "logistics" ? "page" : undefined}
              >
                {t("Payment dashboard")}
              </Link>
              <Link
                href="/organizers?view=logistics"
                aria-current={view === "logistics" ? "page" : undefined}
              >
                {t("Logistics")}
              </Link>
            </nav>
            <NotificationSettings configured={notificationsConfigured} />
            {view === "logistics" ? <LogisticsReview /> : <Dashboard />}
          </>
        )}
      </main>
    </>
  );
}
async function Dashboard() {
  const t = await getTranslator();
  if (!sheetsConfigured())
    return (
      <div className="alert">
        {t(
          "Connect the payment spreadsheet to see the dashboard. The connection setup is documented in the repository README.",
        )}
      </div>
    );
  let log: Awaited<ReturnType<typeof getPaymentLog>>;
  try {
    log = await getPaymentLog();
  } catch (error) {
    console.error(
      "payment-dashboard-load-failed",
      paymentLoadDiagnostic(error),
    );
    return (
      <div className="alert" role="alert">
        {t(
          "The payment log could not be loaded. Refresh to try again, or check the Google Sheets connection and template fields. No payment totals are shown because the data is unavailable.",
        )}
      </div>
    );
  }
  const loadedAt = new Date();
  return (
    <>
      {log.invalidRows.length > 0 && (
        <div className="alert" role="alert">
          <h3>{t("Payment sheet needs attention")}</h3>
          <p>
            {t("Payment Request sheet rows requiring attention:")}{" "}
            <strong>{log.invalidRows.join(", ")}</strong>
          </p>
          <p>
            {t(
              "These rows are excluded from dashboard totals because required payment details are missing or invalid. Correct them in Google Sheets; adding, editing, and completing payments is paused until then.",
            )}
          </p>
        </div>
      )}
      {!log.ready && log.invalidRows.length === 0 && (
        <div className="alert tracking-setup">
          <div>
            <h3>{t("Enable payment tracking")}</h3>
            <p>
              {t(
                "Prepare the spreadsheet’s audit columns to add requests and record completion. Original template fields remain unchanged.",
              )}
            </p>
          </div>
          <InitializeButton />
        </div>
      )}
      <PaymentDashboard
        payments={log.payments.map(websitePayment)}
        ready={log.ready}
        sheetUrl={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}/edit`}
        today={koreaDate(loadedAt)}
        loadedAt={loadedAt.toISOString()}
      />
      <details className="dashboard-template">
        <summary>{t("About this payment log")}</summary>
        <p>
          {t(
            "Based on Paymet_Log_Template.xlsx, Payment Request columns A–L. Request date is in J, completion date in K, and notes in L, with tracking metadata in R:Y. Template examples are excluded. Original sheet summary formulas may use fixed ranges; the dashboard totals include all real requests. Recording a payment does not transfer money.",
          )}
        </p>
      </details>
    </>
  );
}
async function LogisticsReview() {
  const t = await getTranslator();
  let updates: Awaited<ReturnType<typeof getLogisticsLog>> = [];
  let unavailable = false;
  try {
    updates = await getLogisticsLog();
  } catch {
    unavailable = true;
  }
  return (
    <>
      {unavailable ? (
        <p className="alert" role="alert">
          {t(
            "The logistics log could not be loaded. Refresh or check the Google Sheets connection.",
          )}
        </p>
      ) : (
        <LogisticsDashboard updates={updates} />
      )}
      <details className="dashboard-template">
        <summary>{t("Operational reference")}</summary>
        <div className="ops-list">
          {[
            [
              "Current plan",
              "Use the “plan” tab for the January Seoul / Paju / Busan / Gyeongju itinerary. “eng.plan”, “plan_cleaned”, and “plan_cleaned_eng” describe the older March / Jeju route and are not used on the participant hub.",
            ],
            [
              "Arrival and hotel nights",
              "The revised participant itinerary begins with Korea arrival and hotel check-in on January 2 and ends with return travel to Boston on January 11. Share airport, first-night, and departure instructions directly with participants.",
            ],
            [
              "Busan hotel",
              "The “plan” and “hotels” tabs name different Busan properties. Confirm the booking before publishing a hotel name or distributing arrival instructions.",
            ],
            [
              "Intercity transport",
              "The FAQ promises round-trip train tickets within the $1,800 fee; the main plan uses bus transfers. Confirm the mode and explain any change to participants.",
            ],
            [
              "Visits and meals",
              "Confirm institutional visits, speakers, meeting times, and meal coverage. The budget itself flags meal counts and some transport coverage as unresolved.",
            ],
            [
              "Registration dates",
              "The deck’s application timeline includes an inconsistent weekday label and no deadline time zone. Use direct organizer communication for current availability and payment deadlines.",
            ],
            [
              "Private records",
              "Participant personal information, room assignments, account details, and the original source workbooks are not included in the public site or repository. Keep operational files in restricted storage.",
            ],
            [
              "Payment reconciliation",
              "The payment template is for outgoing requests and reimbursements. Mark a request complete after the payment has been made. Its sample rate and budget formulas are not live trek settings.",
            ],
          ].map(([title, body]) => (
            <article key={title}>
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </article>
          ))}
        </div>
      </details>
    </>
  );
}
