import Link from "next/link";
import { LockKeyhole, ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { authConfigured, isOrganizer } from "@/lib/access";
import { getPayments, sheetsConfigured } from "@/lib/sheets";
import { login, logout } from "./actions";
import { PaymentForm, VerifyButton } from "@/components/payment-form";
import type { Payment } from "@/lib/payment-schema";
export const dynamic = "force-dynamic";
export default async function Organizers({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const configured = authConfigured();
  const session = configured ? await auth() : null;
  const allowed = isOrganizer(session?.user?.email);
  const { error } = await searchParams;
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
              Manage payment records and keep the trek running smoothly. Access
              is restricted to approved organizers.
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
          <Dashboard email={session!.user!.email!} />
        )}
      </main>
    </>
  );
}
async function Dashboard({ email }: { email: string }) {
  let payments: Payment[] = [];
  let loadError = "";
  const configured = sheetsConfigured();
  if (configured) {
    try {
      payments = await getPayments();
    } catch {
      loadError =
        "Unable to load the payment log. Check the sheet connection, tab name, and header row.";
    }
  }
  return (
    <>
      <div className="portal-top">
        <div>
          <span className="eyebrow">ORGANIZER WORKSPACE</span>
          <h2>Payment log</h2>
          <span className="subtle">Signed in as {email}</span>
        </div>
        <form action={logout}>
          <button className="button secondary">Sign out</button>
        </form>
      </div>
      {!configured ? (
        <div className="alert">
          Google Sheets is not connected yet. Configure the service account and
          payment sheet using the repository setup guide to enable the log.
        </div>
      ) : loadError ? (
        <div className="alert" role="alert">
          {loadError}
        </div>
      ) : (
        <>
          <p>
            Records are saved directly to the connected Google Sheet. New
            payments remain pending until verified.
          </p>
          <div className="stats">
            <div className="stat">
              <span>Payment records</span>
              <strong>{payments.length}</strong>
            </div>
            <div className="stat">
              <span>Awaiting verification</span>
              <strong>
                {payments.filter((p) => p.status === "Pending").length}
              </strong>
            </div>
            <div className="stat">
              <span>Verified records</span>
              <strong>
                {payments.filter((p) => p.status === "Verified").length}
              </strong>
            </div>
          </div>
          <div className="payment-layout">
            <PaymentForm />
            <div>
              <div className="portal-top">
                <h3>All payments</h3>
                <a
                  href={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}/edit`}
                  target="_blank"
                  rel="noreferrer"
                  className="subtle"
                >
                  Open Google Sheet ↗
                </a>
              </div>
              {payments.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Participant</th>
                        <th>Payment</th>
                        <th>Status</th>
                        <th>Verification</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td>
                            {p.participant}
                            <small>{p.email}</small>
                            <small>{p.paidOn}</small>
                          </td>
                          <td>
                            {new Intl.NumberFormat("en-US", {
                              style: "currency",
                              currency: p.currency,
                            }).format(p.amount)}
                            <small>{p.method}</small>
                            <small>{p.reference}</small>
                          </td>
                          <td>
                            <span
                              className={`status ${p.status === "Verified" ? "verified" : ""}`}
                            >
                              {p.status}
                            </span>
                            <small>Recorded by {p.recordedBy}</small>
                          </td>
                          <td>
                            {p.status === "Pending" ? (
                              <VerifyButton id={p.id} />
                            ) : (
                              <>
                                <span>{p.verifiedBy}</span>
                                <small>{p.verifiedAt}</small>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">
                  <h3>Your payment log starts here.</h3>
                  <p>
                    Add the first received payment using the form.
                    <br />
                    It will appear here after Google Sheets confirms the save.
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
