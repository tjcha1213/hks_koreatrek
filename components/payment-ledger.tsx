"use client";
import { Fragment, useState } from "react";
import { ChevronDown, ChevronUp, FileText, Plus } from "lucide-react";
import { CompleteButton, VerifyButton } from "./payment-form";
import { isOverdue } from "@/lib/payment-dashboard";
import type { Payment } from "@/lib/payment-schema";
export const formatMoney = (amount: number, currency: "USD" | "KRW") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KRW" ? 0 : 2,
  }).format(amount);
export function PaymentLedger({
  payments,
  ready,
  totalCount,
  today,
  onNewRequest,
  onClearFilters,
}: {
  payments: Payment[];
  ready: boolean;
  totalCount: number;
  today: string;
  onNewRequest: () => void;
  onClearFilters: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="dashboard-table-wrap">
      <table className="dashboard-table">
        <caption className="sr-only">
          Payment requests with recipient, amounts, deadlines, and verification
          status
        </caption>
        <thead>
          <tr>
            <th>Payment / purpose</th>
            <th>Recipient</th>
            <th>Requested by</th>
            <th>Amount</th>
            <th>Due date</th>
            <th>Status</th>
            <th>
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => {
            const key = p.id || String(p.rowNumber),
              open = expanded === key;
            return (
              <Fragment key={key}>
                <tr className={open ? "expanded-row" : ""}>
                  <td data-label="Payment">
                    <strong>{p.purpose}</strong>
                    <small>{p.accountType}</small>
                  </td>
                  <td data-label="Recipient">{p.recipient}</td>
                  <td data-label="Requester">{p.requester}</td>
                  <td data-label="Amount" className="amount-cell">
                    {p.amountUSD !== null && (
                      <span>{formatMoney(p.amountUSD, "USD")}</span>
                    )}
                    {p.amountKRW !== null && (
                      <span>{formatMoney(p.amountKRW, "KRW")}</span>
                    )}
                  </td>
                  <td data-label="Due date">
                    <span className={isOverdue(p, today) ? "overdue" : ""}>
                      {p.dueDate || "Not set"}
                    </span>
                    {isOverdue(p, today) && (
                      <small className="overdue">Overdue</small>
                    )}
                  </td>
                  <td data-label="Status">
                    <span className={`status ${p.status.toLowerCase()}`}>
                      {p.status === "Requested"
                        ? "Awaiting payment"
                        : p.status === "Completed"
                          ? "Needs verification"
                          : "Verified"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="table-detail-button"
                      aria-expanded={open}
                      aria-controls={`request-${key}`}
                      aria-label={`${open ? "Hide" : "View"} details for ${p.purpose}`}
                      onClick={() => setExpanded(open ? null : key)}
                    >
                      {open ? "Close" : "View"}{" "}
                      {open ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </button>
                  </td>
                </tr>
                {open && (
                  <tr className="payment-detail-row" id={`request-${key}`}>
                    <td colSpan={7}>
                      <div className="payment-detail-grid">
                        <div>
                          <h4>Payment instructions</h4>
                          <dl>
                            <dt>Bank / payment type</dt>
                            <dd>{p.accountType}</dd>
                            <dt>Account / payment ID</dt>
                            <dd>{p.accountNumber}</dd>
                            <dt>Depositor name</dt>
                            <dd>{p.depositorName || "Not requested"}</dd>
                            <dt>Notes</dt>
                            <dd>{p.notes || "None"}</dd>
                            <dt>Receipt / reference</dt>
                            <dd>{p.reference || "Not provided"}</dd>
                          </dl>
                        </div>
                        <div>
                          <h4>Record history</h4>
                          <dl>
                            <dt>Recorded by</dt>
                            <dd>{p.recordedBy || "Imported sheet record"}</dd>
                            <dt>Created</dt>
                            <dd>{p.createdAt || "Not recorded"}</dd>
                            <dt>Completed</dt>
                            <dd>
                              {p.completedOn || "Not recorded"}
                              {p.completedBy && ` · ${p.completedBy}`}
                            </dd>
                            <dt>Verified</dt>
                            <dd>
                              {p.verifiedAt
                                ? `${p.verifiedAt} · ${p.verifiedBy}`
                                : "Not yet verified"}
                            </dd>
                          </dl>
                        </div>
                        <div className="payment-next-action">
                          <h4>Next step</h4>
                          {!ready ? (
                            <p>
                              Enable template tracking to update this request.
                            </p>
                          ) : p.status === "Verified" ? (
                            <p className="success">This payment is verified.</p>
                          ) : p.status === "Requested" || !p.completedOn ? (
                            <>
                              <p>
                                After paying the recipient, record the date and
                                transfer reference.
                              </p>
                              <CompleteButton
                                id={p.id}
                                reference={p.reference}
                              />
                            </>
                          ) : (
                            <>
                              <p>
                                Check the transfer evidence, then verify this
                                payment.
                              </p>
                              <VerifyButton id={p.id} />
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      {!payments.length && (
        <div className="dashboard-empty">
          <span className="empty-icon">
            <FileText size={27} />
          </span>
          <h3>
            {totalCount
              ? "No requests match these filters."
              : "Your payment log is ready."}
          </h3>
          <p>
            {totalCount
              ? "Clear the filters to see the full log."
              : "New requests will appear here and in your Google Sheet. The template’s example rows are not real payments."}
          </p>
          {totalCount ? (
            <button className="button secondary" onClick={onClearFilters}>
              Clear filters
            </button>
          ) : (
            <button className="button" onClick={onNewRequest} disabled={!ready}>
              <Plus size={16} /> Add first request
            </button>
          )}
        </div>
      )}
    </div>
  );
}
