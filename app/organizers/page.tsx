import Link from "next/link";
import { LockKeyhole, ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { authConfigured, isOrganizer } from "@/lib/access";
import { getPaymentLog, sheetsConfigured } from "@/lib/sheets";
import { login, logout } from "./actions";
import { InitializeButton } from "@/components/payment-form";
import { PaymentDashboard } from "@/components/payment-dashboard";
import { koreaDate } from "@/lib/payment-dashboard";
export const dynamic = "force-dynamic";
export default async function Organizers({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; view?: string }>;
}) {
  const configured = authConfigured(),
    session = configured ? await auth() : null,
    allowed = isOrganizer(session?.user?.email);
  const { error, view } = await searchParams;
  return (
    <>
      <header className="header">
        <Link className="brand" href="/">
          <span className="brand-mark">韓</span>
          <span>
            HKS <b>KOREA TREK</b>
            <small>ORGANIZER PORTAL</small>
          </span>
        </Link>
        <Link className="nav-portal" href="/">
          <ArrowLeft size={14} /> Participant hub
        </Link>
      </header>
      <main className="portal">
        {!allowed ? (
          <div className="login-panel">
            <LockKeyhole size={25} />
            <h1>A space for the team.</h1>
            <p>
              Manage trek expenses and reimbursement requests using the Payment
              Request template. Access is restricted to approved organizers.
            </p>
            {error && (
              <p className="alert">
                Sign-in was unsuccessful. Use an approved organizer Google
                account.
              </p>
            )}
            {configured ? (
              <form action={login}>
                <button className="button">
                  Continue with Google <span>↗</span>
                </button>
              </form>
            ) : (
              <div className="alert">
                Organizer sign-in is not yet configured. The portal remains
                locked until setup is complete.
              </div>
            )}
            <p className="subtle">
              Looking for trip information?{" "}
              <Link href="/">Visit the participant hub →</Link>
            </p>
          </div>
        ) : (
          <>
            <div className="portal-top">
              <div>
                <span className="eyebrow">
                  KOREA TREK 2027 · ORGANIZER WORKSPACE
                </span>
                <h2>
                  {view === "logistics"
                    ? "Logistics review"
                    : "Payment dashboard"}
                </h2>
                <span className="subtle">
                  Signed in as {session!.user!.email}
                </span>
              </div>
              <form action={logout}>
                <button className="button secondary">Sign out</button>
              </form>
            </div>
            <nav className="portal-tabs">
              <Link
                href="/organizers"
                aria-current={view !== "logistics" ? "page" : undefined}
              >
                Payment dashboard
              </Link>
              <Link
                href="/organizers?view=logistics"
                aria-current={view === "logistics" ? "page" : undefined}
              >
                Logistics review
              </Link>
            </nav>
            {view === "logistics" ? <LogisticsReview /> : <Dashboard />}
          </>
        )}
      </main>
    </>
  );
}
async function Dashboard() {
  if (!sheetsConfigured())
    return (
      <div className="alert">
        Connect the payment spreadsheet to see the dashboard. The connection
        setup is documented in the repository README.
      </div>
    );
  let log: Awaited<ReturnType<typeof getPaymentLog>>;
  try {
    log = await getPaymentLog();
  } catch {
    return (
      <div className="alert" role="alert">
        The payment log could not be loaded. Refresh to try again, or check the
        Google Sheets connection and template fields. No payment totals are
        shown because the data is unavailable.
      </div>
    );
  }
  const loadedAt = new Date();
  return (
    <>
      {!log.ready && (
        <div className="alert">
          <h3>Enable payment tracking</h3>
          <p>
            Prepare the spreadsheet’s audit columns to add requests and record
            completion or verification. Original template fields remain
            unchanged.
          </p>
          <InitializeButton />
        </div>
      )}
      <PaymentDashboard
        payments={log.payments}
        ready={log.ready}
        sheetUrl={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}/edit`}
        today={koreaDate(loadedAt)}
        loadedAt={loadedAt.toISOString()}
      />
      <details className="dashboard-template">
        <summary>About this payment log</summary>
        <p>
          Based on Paymet_Log_Template.xlsx, Payment Request columns A–K. The
          original fields remain intact, with tracking metadata in R:Y. Template
          examples are excluded. Original sheet summary formulas may use fixed
          ranges; the dashboard totals include all real requests. Recording a
          payment does not transfer money.
        </p>
      </details>
    </>
  );
}
function LogisticsReview() {
  return (
    <>
      <p>
        Review items from Korea_Trek_Logistics.xlsx and the info-session deck.
        The participant hub uses the confirmed January 3–11, 2027 trip and
        labels the daily program as a draft.
      </p>
      <div className="ops-list">
        {[
          [
            "Current plan",
            "Use the “plan” tab for the January Seoul / Paju / Busan / Gyeongju itinerary. “eng.plan”, “plan_cleaned”, and “plan_cleaned_eng” describe the older March / Jeju route and are not used on the participant hub.",
          ],
          [
            "Arrival and hotel nights",
            "The deck starts January 3, while the main plan includes January 2 pre-arrival arrangements. Confirm first-night coverage and arrival instructions. January 11 has no detailed group program.",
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
            "The payment template is for outgoing requests and reimbursements. Review transfer evidence before verifying. Its sample rate and budget formulas are not live trek settings.",
          ],
        ].map(([title, body]) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </>
  );
}
