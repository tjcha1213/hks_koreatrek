"use client";
import { useState } from "react";
import { CompleteButton, VerifyButton } from "./payment-form";
import { summarizePayments, type Payment } from "@/lib/payment-schema";
const money = (amount: number, currency: "USD" | "KRW") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KRW" ? 0 : 2,
  }).format(amount);
export function PaymentLedger({
  payments,
  ready,
}: {
  payments: Payment[];
  ready: boolean;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [rate, setRate] = useState("");
  const totals = summarizePayments(payments);
  const completed = payments.filter((p) => p.status !== "Requested").length;
  const filtered = payments.filter(
    (p) =>
      (status === "All" || p.status === status) &&
      [p.requester, p.recipient, p.purpose, p.accountType]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const fx = Number(rate);
  return (
    <>
      <div className="stats ledger-stats">
        <div className="stat">
          <span>Requests</span>
          <strong>{payments.length}</strong>
        </div>
        <div className="stat">
          <span>Awaiting payment</span>
          <strong>
            {payments.filter((p) => p.status === "Requested").length}
          </strong>
        </div>
        <div className="stat">
          <span>Completed (incl. verified)</span>
          <strong>{completed}</strong>
        </div>
        <div className="stat">
          <span>Verified</span>
          <strong>
            {payments.filter((p) => p.status === "Verified").length}
          </strong>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <caption className="subtle">
            Amounts by workflow status. USD and KRW remain separate.
          </caption>
          <thead>
            <tr>
              <th>Stage</th>
              <th>USD</th>
              <th>KRW</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Requested (unpaid)", totals.requested],
              ["Completed (including verified)", totals.completed],
              ["Verified only", totals.verified],
            ].map(([label, total]) => {
              const t = total as { usd: number; krw: number };
              return (
                <tr key={String(label)}>
                  <td>{String(label)}</td>
                  <td>{money(t.usd, "USD")}</td>
                  <td>{money(t.krw, "KRW")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="fx-summary">
        <label>
          Optional comparison rate (KRW per USD){" "}
          <input
            className="fx-input"
            type="number"
            min="0.01"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="Enter an agreed rate"
          />
        </label>
        <p>
          {Number.isFinite(fx) && fx > 0
            ? `Completed payments, USD equivalent: ${money(totals.completed.usd + totals.completed.krw / fx, "USD")}. Formula: USD + KRW ÷ ${fx.toLocaleString("en-US")}.`
            : "Enter an agreed rate to compare completed spending in USD. No exchange rate is assumed."}
        </p>
        <small className="subtle">
          For comparison only; this input does not change the sheet or the
          original amounts.
        </small>
      </div>
      <div className="ledger-toolbar">
        <label className="sr-only" htmlFor="payment-search">
          Search requests
        </label>
        <input
          id="payment-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search requester, recipient, purpose…"
        />
        <label className="sr-only" htmlFor="payment-status">
          Workflow status
        </label>
        <select
          id="payment-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["All", "Requested", "Completed", "Verified"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span className="subtle">
          {filtered.length} of {payments.length}
        </span>
      </div>
      {filtered.length ? (
        <div className="table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Request / recipient</th>
                <th>Amounts</th>
                <th>Due / completed</th>
                <th>Status & verification</th>
              </tr>
            </thead>
            <tbody>
              {[...filtered].reverse().map((p) => (
                <tr key={p.id || p.rowNumber}>
                  <td>
                    <strong>{p.purpose}</strong>
                    <small>Requested by {p.requester}</small>
                    <small>Recipient: {p.recipient}</small>
                    <details>
                      <summary>Account & record details</summary>
                      <div className="row-details">
                        <div>Bank / payment type: {p.accountType}</div>
                        <div>Account / payment ID: {p.accountNumber}</div>
                        <div>
                          Depositor name: {p.depositorName || "Not requested"}
                        </div>
                        <div>Notes: {p.notes || "None"}</div>
                        <div>
                          Receipt / reference: {p.reference || "Not provided"}
                        </div>
                        <div>
                          Recorded by: {p.recordedBy || "Imported sheet record"}
                        </div>
                        <div>Created: {p.createdAt || "Not recorded"}</div>
                        <div>
                          Completed by: {p.completedBy || "Not recorded"}
                        </div>
                        <div>
                          Record ID: {p.id || "Awaiting initialization"}
                        </div>
                      </div>
                    </details>
                  </td>
                  <td>
                    {p.amountUSD !== null && (
                      <div>{money(p.amountUSD, "USD")}</div>
                    )}
                    {p.amountKRW !== null && (
                      <div>{money(p.amountKRW, "KRW")}</div>
                    )}
                  </td>
                  <td>
                    <div>Due: {p.dueDate || "Not specified"}</div>
                    <small>Completed: {p.completedOn || "Not recorded"}</small>
                  </td>
                  <td>
                    <span className={`status ${p.status.toLowerCase()}`}>
                      {p.status}
                    </span>
                    {ready &&
                    p.status !== "Verified" &&
                    (p.status === "Requested" || !p.completedOn) ? (
                      <CompleteButton id={p.id} reference={p.reference} />
                    ) : null}
                    {ready && p.status === "Completed" && p.completedOn ? (
                      <>
                        <p className="form-hint">
                          Review the transfer evidence before verifying.
                        </p>
                        <VerifyButton id={p.id} />
                      </>
                    ) : null}
                    {p.status === "Verified" && (
                      <>
                        <small>{p.verifiedBy}</small>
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
          <h3>
            {payments.length
              ? "No matching requests."
              : "No payment requests yet."}
          </h3>
          <p>
            {payments.length
              ? "Try another search or status."
              : "Create the first trek expense or reimbursement request. Template examples are excluded."}
          </p>
        </div>
      )}
    </>
  );
}
