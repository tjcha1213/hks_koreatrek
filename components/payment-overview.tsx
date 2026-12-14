"use client";
import { useState } from "react";
import { CircleCheck, Clock3 } from "lucide-react";
import { useT } from "./language-provider";
import { formatMoney } from "./payment-ledger";
import type {
  DashboardFilter,
  dashboardSummary,
} from "@/lib/payment-dashboard";

export function PaymentOverview({
  summary,
  status,
  onFilter,
}: {
  summary: ReturnType<typeof dashboardSummary>;
  status: DashboardFilter;
  onFilter: (status: DashboardFilter) => void;
}) {
  const t = useT();
  const [currency, setCurrency] = useState<"usd" | "krw">(
    summary.allAmounts.usd === 0 && summary.allAmounts.krw > 0 ? "krw" : "usd",
  );
  const total = summary.allAmounts[currency];
  const awaiting = summary.requestedAmounts[currency];
  const completed = summary.completedAmounts[currency];
  const completedShare = total > 0 ? (completed / total) * 100 : 0;
  const money = (amount: number) =>
    formatMoney(amount, currency === "usd" ? "USD" : "KRW");
  const stages = [
    {
      filter: "Requested" as const,
      label: "Awaiting payment",
      amount: awaiting,
      count: summary.requested,
      icon: Clock3,
    },
    {
      filter: "Completed" as const,
      label: "Completed",
      amount: completed,
      count: summary.completed,
      icon: CircleCheck,
    },
  ];
  return (
    <section className="payment-overview" aria-label={t("Payment overview")}>
      <div className="payment-overview-heading">
        <div>
          <h3>{t("Payment overview")}</h3>
          <p>{t("Compare requested and completed amounts by currency.")}</p>
        </div>
        <div
          className="payment-currency-switch"
          role="group"
          aria-label={t("Chart currency")}
        >
          {(["usd", "krw"] as const).map((code) => (
            <button
              type="button"
              key={code}
              aria-pressed={currency === code}
              onClick={() => setCurrency(code)}
            >
              <span>{code.toUpperCase()}</span>
              <strong>
                {formatMoney(
                  summary.allAmounts[code],
                  code === "usd" ? "USD" : "KRW",
                )}
              </strong>
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="payment-total-control"
        aria-pressed={status === "All"}
        onClick={() => onFilter("All")}
      >
        <span className="payment-bar-label">
          <span>
            {t("All requests")} <small>({summary.total})</small>
          </span>
          <strong>{money(total)}</strong>
        </span>
        <span className="payment-amount-track" aria-hidden="true">
          <span
            className="payment-total-fill"
            style={{ width: total > 0 ? "100%" : "0%" }}
          />
        </span>
      </button>
      <div className="payment-progress-block">
        <div className="payment-bar-label">
          <span>{t("Payment progress")}</span>
          <strong>
            {completedShare.toLocaleString("en-US", {
              maximumFractionDigits: 1,
            })}
            % {t("Completed")}
          </strong>
        </div>
        <div
          className="payment-amount-track payment-stacked-track"
          role="img"
          aria-label={`${t("Awaiting payment")}: ${money(awaiting)}; ${t("Completed")}: ${money(completed)}`}
        >
          <span
            className="payment-awaiting-fill"
            style={{ width: total > 0 ? `${100 - completedShare}%` : "0%" }}
          />
          <span
            className="payment-completed-fill"
            style={{ width: `${completedShare}%` }}
          />
        </div>
        {total === 0 && (
          <p className="payment-empty-chart">
            {t("No requests in this currency yet.")}
          </p>
        )}
      </div>
      <div className="payment-stage-legend">
        {stages.map((stage) => (
          <button
            type="button"
            key={stage.filter}
            className={`payment-stage-${stage.filter.toLowerCase()}`}
            aria-pressed={status === stage.filter}
            onClick={() => onFilter(stage.filter)}
          >
            <span>
              <stage.icon size={18} />
              <span>
                {t(stage.label)} <small>({stage.count})</small>
              </span>
            </span>
            <strong>{money(stage.amount)}</strong>
          </button>
        ))}
      </div>
      <p className="payment-overview-hint">
        {t(
          "Select a status to filter the log. Bars show all requests in the selected currency.",
        )}
      </p>
    </section>
  );
}
