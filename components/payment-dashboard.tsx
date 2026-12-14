"use client";
import { useT } from "@/components/language-provider";
import { useCallback, useRef, useState } from "react";
import {
  Plus,
  Download,
  ExternalLink,
  X,
  Search,
  CircleCheck,
  Clock3,
  ClipboardList,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import {
  dashboardSummary,
  filterPayments,
  type DashboardFilter,
  type PaymentSort,
} from "@/lib/payment-dashboard";
import { summarizePayments, type Payment } from "@/lib/payment-schema";
import { PaymentLedger, formatMoney } from "./payment-ledger";
import { PaymentForm } from "./payment-form";
import { RefreshLog } from "./refresh-log";
export function PaymentDashboard({
  payments,
  ready,
  sheetUrl,
  today,
  loadedAt,
}: {
  payments: Payment[];
  ready: boolean;
  sheetUrl: string;
  today: string;
  loadedAt: string;
}) {
  const t = useT();
  const [status, setStatus] = useState<DashboardFilter>("All");
  const [query, setQuery] = useState("");
  const [currency, setCurrency] = useState("All");
  const [sort, setSort] = useState<PaymentSort>("sheet");
  const [rate, setRate] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const summary = dashboardSummary(payments, today),
    totals = summarizePayments(payments),
    filtered = filterPayments(payments, {
      status,
      query,
      currency,
      sort,
      today,
    });
  const openNew = () => {
    setNotice("");
    dialog.current?.showModal();
  };
  const saved = useCallback((notificationNotice?: string) => {
    dialog.current?.close();
    setNotice(
      notificationNotice ||
        "Payment request saved. Your dashboard and Google Sheet are up to date.",
    );
  }, []);
  function clear() {
    setStatus("All");
    setQuery("");
    setCurrency("All");
    setSort("sheet");
  }
  const cards = [
    {
      filter: "All" as const,
      label: "All requests",
      count: summary.total,
      amounts: summary.allAmounts,
      icon: ClipboardList,
    },
    {
      filter: "Requested" as const,
      label: "Awaiting payment",
      count: summary.requested,
      amounts: summary.requestedAmounts,
      icon: Clock3,
    },
    {
      filter: "Completed" as const,
      label: "Needs verification",
      count: summary.review,
      amounts: summary.reviewAmounts,
      icon: CircleCheck,
    },
    {
      filter: "Verified" as const,
      label: "Verified",
      count: summary.verified,
      amounts: summary.verifiedAmounts,
      icon: ShieldCheck,
    },
  ];
  return (
    <div className="payment-dashboard">
      <div className="dashboard-actions">
        <div className="connection-state">
          <span className="connection-dot" />
          <div>
            <strong>{t("Connected to Google Sheets")}</strong>
            <small>
              {t("Loaded")}
              {t(" ")}
              {t(
                new Intl.DateTimeFormat("en-US", {
                  timeZone: "Asia/Seoul",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }).format(new Date(loadedAt)),
              )}
              {t(" ")}
              {t("KST · refreshes every minute")}
            </small>
          </div>
        </div>
        <div className="dashboard-buttons">
          <RefreshLog />
          <a className="button secondary" href="/organizers/export">
            <Download size={15} />
            {t(" Download CSV")}
          </a>
          <button className="button" onClick={openNew} disabled={!ready}>
            <Plus size={16} />
            {t(" New request")}
          </button>
        </div>
      </div>
      {notice && (
        <div className="dashboard-notice" role="status">
          <CircleCheck size={17} />
          {t(notice)}
          <button
            aria-label={t("Dismiss notification")}
            onClick={() => setNotice("")}
          >
            <X size={14} />
          </button>
        </div>
      )}
      <div className="dashboard-cards">
        {cards.map((card) => (
          <button
            className={`dashboard-card dashboard-card-${card.filter.toLowerCase()} ${status === card.filter ? "active" : ""}`}
            aria-pressed={status === card.filter}
            key={card.filter}
            onClick={() => setStatus(card.filter)}
          >
            <span className="dashboard-card-label">
              {t(card.label)}
              <card.icon size={19} />
            </span>
            <strong>
              {t(card.count)}
              <span>{t(card.count === 1 ? "request" : "requests")}</span>
            </strong>
            <span className="dashboard-card-amounts">
              {t(formatMoney(card.amounts.usd, "USD"))}
              <span>{t(formatMoney(card.amounts.krw, "KRW"))}</span>
            </span>
          </button>
        ))}
      </div>
      {summary.overdue > 0 && (
        <button className="overdue-banner" onClick={() => setStatus("Overdue")}>
          <AlertCircle size={17} />
          <span>
            {t(summary.overdue)}
            {t(" unpaid")}
            {t(" ")}
            {t(summary.overdue === 1 ? "request is" : "requests are")}
            {t(" past the due date.")}
          </span>
          <b>{t("Review overdue requests →")}</b>
        </button>
      )}
      <section className="dashboard-log" aria-labelledby="payment-log-title">
        <div className="dashboard-log-heading">
          <div>
            <h3 id="payment-log-title">{t("Payment log")}</h3>
            <p>{t("Track every request from payment through verification.")}</p>
          </div>
          <a href={sheetUrl} target="_blank" rel="noreferrer">
            {t("Open Google Sheet ")}
            <ExternalLink size={14} />
          </a>
        </div>
        <div className="dashboard-filters">
          <div className="dashboard-search">
            <Search size={17} />
            <label htmlFor="payment-search" className="sr-only">
              {t("Search payment requests")}
            </label>
            <input
              id="payment-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search purpose, recipient, requester…")}
            />
          </div>
          <label>
            {t("Status")}
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as DashboardFilter)}
            >
              <option value="All">{t("All statuses")}</option>
              <option value="Requested">{t("Awaiting payment")}</option>
              <option value="Completed">{t("Needs verification")}</option>
              <option value="Verified">{t("Verified")}</option>
              <option value="Overdue">{t("Overdue")}</option>
            </select>
          </label>
          <label>
            {t("Currency")}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="All">{t("USD + KRW")}</option>
              <option value="USD">{t("USD")}</option>
              <option value="KRW">{t("KRW")}</option>
            </select>
          </label>
          <label>
            {t("Sort by")}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as PaymentSort)}
            >
              <option value="sheet">{t("Sheet order (top to bottom)")}</option>
              <option value="newest">{t("Newest first")}</option>
              <option value="due">{t("Due date")}</option>
              <option value="usd">{t("USD amount")}</option>
              <option value="krw">{t("KRW amount")}</option>
            </select>
          </label>
        </div>
        <div className="dashboard-results">
          <span aria-live="polite">
            {t("Showing ")}
            {t(filtered.length)}
            {t(" of ")}
            {t(payments.length)}
            {t(" requests")}
          </span>
          {(status !== "All" || query || currency !== "All") && (
            <button onClick={clear}>{t("Clear filters")}</button>
          )}
        </div>
        <PaymentLedger
          payments={filtered}
          ready={ready}
          totalCount={payments.length}
          today={today}
          onNewRequest={openNew}
          onClearFilters={clear}
        />
      </section>
      <div className="dashboard-footer">
        <p>
          {t(
            "USD and KRW are tracked separately. Completed payments await verification. CSV downloads include all real requests, regardless of filters.",
          )}
        </p>
        <a
          href={sheetUrl.replace("/edit", "/export?format=xlsx")}
          target="_blank"
          rel="noreferrer"
        >
          <Download size={14} />
          {t(" Download full workbook (.xlsx)")}
        </a>
      </div>
      <details className="dashboard-conversion">
        <summary>{t("Currency comparison")}</summary>
        <label>
          {t("Agreed rate (KRW per USD)")}
          <input
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            min="0.01"
            step="0.01"
            placeholder={t("Enter rate")}
          />
        </label>
        <p>
          {t(
            Number.isFinite(Number(rate)) && Number(rate) > 0
              ? `Completed spending including verified payments: ${formatMoney(totals.completed.usd + totals.completed.krw / Number(rate), "USD")} equivalent.`
              : "Enter an agreed rate to compare completed spending in USD.",
          )}
        </p>
        <small>
          {t(
            "This comparison does not change the original payment amounts or the sheet.",
          )}
        </small>
      </details>
      <dialog
        ref={dialog}
        className="request-dialog"
        aria-label={t("New payment request")}
      >
        <div className="request-dialog-top">
          <span className="eyebrow">{t("KOREA TREK · ORGANIZER PAYMENT")}</span>
          <button
            type="button"
            aria-label={t("Close request form")}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <PaymentForm onSaved={saved} />
      </dialog>
    </div>
  );
}
