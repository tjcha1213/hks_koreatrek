"use client";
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
  const saved = useCallback(() => {
    dialog.current?.close();
    setNotice(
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
            <strong>Connected to Google Sheets</strong>
            <small>
              Loaded{" "}
              {new Intl.DateTimeFormat("en-US", {
                timeZone: "Asia/Seoul",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }).format(new Date(loadedAt))}{" "}
              KST · refreshes every minute
            </small>
          </div>
        </div>
        <div className="dashboard-buttons">
          <RefreshLog />
          <a className="button secondary" href="/organizers/export">
            <Download size={15} /> Download CSV
          </a>
          <button className="button" onClick={openNew} disabled={!ready}>
            <Plus size={16} /> New request
          </button>
        </div>
      </div>
      {notice && (
        <div className="dashboard-notice" role="status">
          <CircleCheck size={17} />
          {notice}
          <button
            aria-label="Dismiss notification"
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
              {card.label}
              <card.icon size={19} />
            </span>
            <strong>
              {card.count}
              <span>{card.count === 1 ? "request" : "requests"}</span>
            </strong>
            <span className="dashboard-card-amounts">
              {formatMoney(card.amounts.usd, "USD")}
              <span>{formatMoney(card.amounts.krw, "KRW")}</span>
            </span>
          </button>
        ))}
      </div>
      {summary.overdue > 0 && (
        <button className="overdue-banner" onClick={() => setStatus("Overdue")}>
          <AlertCircle size={17} />
          <span>
            {summary.overdue} unpaid{" "}
            {summary.overdue === 1 ? "request is" : "requests are"} past the due
            date.
          </span>
          <b>Review overdue requests →</b>
        </button>
      )}
      <section className="dashboard-log" aria-labelledby="payment-log-title">
        <div className="dashboard-log-heading">
          <div>
            <h3 id="payment-log-title">Payment log</h3>
            <p>Track every request from payment through verification.</p>
          </div>
          <a href={sheetUrl} target="_blank" rel="noreferrer">
            Open Google Sheet <ExternalLink size={14} />
          </a>
        </div>
        <div className="dashboard-filters">
          <div className="dashboard-search">
            <Search size={17} />
            <label htmlFor="payment-search" className="sr-only">
              Search payment requests
            </label>
            <input
              id="payment-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search purpose, recipient, requester…"
            />
          </div>
          <label>
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as DashboardFilter)}
            >
              <option value="All">All statuses</option>
              <option value="Requested">Awaiting payment</option>
              <option value="Completed">Needs verification</option>
              <option value="Verified">Verified</option>
              <option value="Overdue">Overdue</option>
            </select>
          </label>
          <label>
            Currency
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="All">USD + KRW</option>
              <option value="USD">USD</option>
              <option value="KRW">KRW</option>
            </select>
          </label>
          <label>
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as PaymentSort)}
            >
              <option value="sheet">Sheet order (top to bottom)</option>
              <option value="newest">Newest first</option>
              <option value="due">Due date</option>
              <option value="usd">USD amount</option>
              <option value="krw">KRW amount</option>
            </select>
          </label>
        </div>
        <div className="dashboard-results">
          <span aria-live="polite">
            Showing {filtered.length} of {payments.length} requests
          </span>
          {(status !== "All" || query || currency !== "All") && (
            <button onClick={clear}>Clear filters</button>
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
          USD and KRW are tracked separately. Completed payments await
          verification. CSV downloads include all real requests, regardless of
          filters.
        </p>
        <a
          href={sheetUrl.replace("/edit", "/export?format=xlsx")}
          target="_blank"
          rel="noreferrer"
        >
          <Download size={14} /> Download full workbook (.xlsx)
        </a>
      </div>
      <details className="dashboard-conversion">
        <summary>Currency comparison</summary>
        <label>
          Agreed rate (KRW per USD)
          <input
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            min="0.01"
            step="0.01"
            placeholder="Enter rate"
          />
        </label>
        <p>
          {Number.isFinite(Number(rate)) && Number(rate) > 0
            ? `Completed spending including verified payments: ${formatMoney(totals.completed.usd + totals.completed.krw / Number(rate), "USD")} equivalent.`
            : "Enter an agreed rate to compare completed spending in USD."}
        </p>
        <small>
          This comparison does not change the original payment amounts or the
          sheet.
        </small>
      </details>
      <dialog
        ref={dialog}
        className="request-dialog"
        aria-label="New payment request"
      >
        <div className="request-dialog-top">
          <span className="eyebrow">KOREA TREK · ORGANIZER PAYMENT</span>
          <button
            type="button"
            aria-label="Close request form"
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
