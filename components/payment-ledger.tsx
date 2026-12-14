"use client";
import { useT } from "@/components/language-provider";
import { Fragment, useState } from "react";
import { ChevronDown, ChevronUp, FileText, Plus } from "lucide-react";
import {
  CompleteButton,
  QuickCompleteButton,
  VerifyButton,
  PaymentForm,
  DeletePaymentForm,
} from "./payment-form";
import { isOverdue, paymentRequestDate } from "@/lib/payment-dashboard";
import { paymentVersion, type Payment } from "@/lib/payment-schema";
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
  const t = useT();
  const [editor, setEditor] = useState<{
    payment: Payment;
    mode: "edit" | "delete";
  } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="dashboard-table-wrap">
      <table className="dashboard-table">
        <caption className="sr-only">
          {t(
            "Payment requests with recipient, amounts, deadlines, and verification status",
          )}
        </caption>
        <thead>
          <tr>
            <th>{t("Payment / purpose")}</th>
            <th>{t("Recipient")}</th>
            <th>{t("Requested by")}</th>
            <th title={t("Dates shown in Korea Standard Time.")}>
              {t("Date requested")}
            </th>
            <th>{t("Amount")}</th>
            <th>{t("Due date")}</th>
            <th>{t("Status")}</th>
            <th>
              <span className="sr-only">{t("Details")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => {
            const key = p.id || String(p.rowNumber),
              open = expanded === key,
              requestedDate = paymentRequestDate(p);
            return (
              <Fragment key={key}>
                <tr className={open ? "expanded-row" : ""}>
                  <td data-label={t("Payment")}>
                    <strong>{p.purpose}</strong>
                    <small>{p.accountType}</small>
                  </td>
                  <td data-label={t("Recipient")}>{p.recipient}</td>
                  <td data-label={t("Requester")}>{p.requester}</td>
                  <td data-label={t("Date requested")}>
                    {requestedDate ? (
                      <time
                        dateTime={requestedDate}
                        title={t("Dates shown in Korea Standard Time.")}
                      >
                        {requestedDate}
                      </time>
                    ) : (
                      <span
                        title={t("The original request date was not recorded.")}
                      >
                        {t("Not recorded")}
                      </span>
                    )}
                  </td>
                  <td data-label={t("Amount")} className="amount-cell">
                    {p.amountUSD !== null && (
                      <span>{formatMoney(p.amountUSD, "USD")}</span>
                    )}
                    {p.amountKRW !== null && (
                      <span>{formatMoney(p.amountKRW, "KRW")}</span>
                    )}
                  </td>
                  <td data-label={t("Due date")}>
                    <span className={isOverdue(p, today) ? "overdue" : ""}>
                      {p.dueDate || t("Not set")}
                    </span>
                    {isOverdue(p, today) && (
                      <small className="overdue">{t("Overdue")}</small>
                    )}
                  </td>
                  <td data-label={t("Status")}>
                    <span className={`status ${p.status.toLowerCase()}`}>
                      {t(
                        p.status === "Requested"
                          ? "Awaiting payment"
                          : p.status === "Completed"
                            ? "Completed"
                            : "Verified",
                      )}
                    </span>
                    {p.status === "Completed" && (
                      <small>{t("Needs verification")}</small>
                    )}
                  </td>
                  <td>
                    <div className="ledger-actions">
                      {ready && (
                        <QuickCompleteButton
                          key={`${p.id}-${p.status}`}
                          payment={p}
                        />
                      )}
                      <button
                        className="table-detail-button"
                        aria-expanded={open}
                        aria-controls={`request-${key}`}
                        aria-label={`${t(open ? "Hide" : "View")} ${t("Details")}: ${p.purpose}`}
                        onClick={() => setExpanded(open ? null : key)}
                      >
                        {t(open ? "Close" : "View")}
                        {t(" ")}
                        {open ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
                      </button>
                      {ready && (
                        <>
                          <button
                            className="table-detail-button"
                            onClick={() => {
                              setExpanded(key);
                              setEditor({ payment: p, mode: "edit" });
                            }}
                          >
                            {t("Edit")}
                          </button>
                          <button
                            className="table-detail-button danger"
                            onClick={() => {
                              setExpanded(key);
                              setEditor({ payment: p, mode: "delete" });
                            }}
                          >
                            {t("Delete")}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
                {open && (
                  <tr className="payment-detail-row" id={`request-${key}`}>
                    <td colSpan={8}>
                      {editor?.payment.id === p.id ? (
                        <div className="ledger-editor">
                          {editor.mode === "edit" ? (
                            <>
                              <button
                                type="button"
                                className="button secondary"
                                onClick={() => setEditor(null)}
                              >
                                {t("Cancel")}
                              </button>
                              <PaymentForm
                                key={paymentVersion(editor.payment)}
                                payment={editor.payment}
                                onSaved={() => setEditor(null)}
                              />
                            </>
                          ) : (
                            <DeletePaymentForm
                              payment={editor.payment}
                              onCancel={() => setEditor(null)}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="payment-detail-grid">
                          <div>
                            <h4>{t("Payment instructions")}</h4>
                            <dl>
                              <dt>{t("Bank / payment type")}</dt>
                              <dd>{p.accountType}</dd>
                              <dt>{t("Account / payment ID")}</dt>
                              <dd>{p.accountNumber}</dd>
                              <dt>{t("Depositor name")}</dt>
                              <dd>{p.depositorName || t("Not requested")}</dd>
                              <dt>{t("Notes")}</dt>
                              <dd>{p.notes || t("None")}</dd>
                              <dt>{t("Receipt / reference")}</dt>
                              <dd>{p.reference || t("Not provided")}</dd>
                            </dl>
                          </div>
                          <div>
                            <h4>{t("Record history")}</h4>
                            <dl>
                              <dt>{t("Recorded by")}</dt>
                              <dd>
                                {p.recordedBy || t("Imported sheet record")}
                              </dd>
                              <dt>{t("Created")}</dt>
                              <dd>{p.createdAt || t("Not recorded")}</dd>
                              <dt>{t("Completed")}</dt>
                              <dd>
                                {p.completedOn || t("Not recorded")}
                                {p.completedBy && ` · ${p.completedBy}`}
                              </dd>
                              <dt>{t("Verified")}</dt>
                              <dd>
                                {p.verifiedAt
                                  ? `${p.verifiedAt} · ${p.verifiedBy}`
                                  : t("Not yet verified")}
                              </dd>
                            </dl>
                          </div>
                          <div className="payment-next-action">
                            <h4>{t("Next step")}</h4>
                            {!ready ? (
                              <p>
                                {t(
                                  "Enable template tracking to update this request.",
                                )}
                              </p>
                            ) : p.status === "Verified" ? (
                              <p className="success">
                                {t("This payment is verified.")}
                              </p>
                            ) : p.status === "Requested" || !p.completedOn ? (
                              <>
                                <p>
                                  {t(
                                    "After paying the recipient, record the date and transfer reference.",
                                  )}
                                </p>
                                <CompleteButton
                                  id={p.id}
                                  reference={p.reference}
                                />
                              </>
                            ) : (
                              <>
                                <p>
                                  {t(
                                    "Check the transfer evidence, then verify this payment.",
                                  )}
                                </p>
                                <VerifyButton id={p.id} />
                              </>
                            )}
                          </div>
                        </div>
                      )}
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
            {t(
              totalCount
                ? "No requests match these filters."
                : "Your payment log is ready.",
            )}
          </h3>
          <p>
            {t(
              totalCount
                ? "Clear the filters to see the full log."
                : "New requests will appear here and in your Google Sheet. The template’s example rows are not real payments.",
            )}
          </p>
          {totalCount ? (
            <button className="button secondary" onClick={onClearFilters}>
              {t("Clear filters")}
            </button>
          ) : (
            <button className="button" onClick={onNewRequest} disabled={!ready}>
              <Plus size={16} />
              {t(" Add first request")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
