"use client";
import { useT } from "@/components/language-provider";
import { useActionState, useEffect, useState } from "react";
import {
  addPayment,
  edit,
  remove,
  completeToday,
  markAwaitingPayment,
  initialize,
} from "@/app/organizers/actions";
import { koreaDate } from "@/lib/payment-dashboard";
import {
  PRIVATE_PAYMENT_FIELDS,
  type PrivatePaymentField,
  type WebsitePayment,
} from "@/lib/payment-view";
const blank = {
  requester: "",
  recipient: "",
  accountType: "",
  accountNumber: "",
  depositorName: "",
  amountUSD: "",
  amountKRW: "",
  purpose: "",
  dueDate: "",
  requestedOn: "",
  notes: "",
  reference: "",
};
export function PaymentForm({
  onSaved,
  payment,
}: {
  onSaved?: (notice?: string) => void;
  payment?: WebsitePayment;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(
    payment ? edit : addPayment,
    {},
  );
  const [draft, setDraft] = useState(() =>
    payment
      ? (Object.fromEntries(
          Object.keys(blank).map((key) => [
            key,
            PRIVATE_PAYMENT_FIELDS.includes(key as PrivatePaymentField)
              ? ""
              : String(payment[key as keyof typeof blank] ?? ""),
          ]),
        ) as typeof blank)
      : blank,
  );
  const [changedFields, setChangedFields] = useState<PrivatePaymentField[]>([]);
  const [id, setId] = useState(payment?.id || "");
  useEffect(() => {
    if (!payment) {
      setId(crypto.randomUUID());
      setDraft((d) => ({ ...d, requestedOn: koreaDate(new Date()) }));
    }
  }, [payment]);
  useEffect(() => {
    if (state.success) {
      if (!payment) {
        setDraft({ ...blank, requestedOn: koreaDate(new Date()) });
        setId(crypto.randomUUID());
      }
      onSaved?.(state.notice);
    }
  }, [state, onSaved, payment]);
  function field(name: keyof typeof blank) {
    return {
      name,
      value: draft[name],
      placeholder:
        payment && PRIVATE_PAYMENT_FIELDS.includes(name as PrivatePaymentField)
          ? t("Leave unchanged, or enter a replacement")
          : undefined,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        setDraft((d) => ({ ...d, [name]: e.target.value }));
        if (PRIVATE_PAYMENT_FIELDS.includes(name as PrivatePaymentField))
          setChangedFields((fields) =>
            fields.includes(name as PrivatePaymentField)
              ? fields
              : [...fields, name as PrivatePaymentField],
          );
      },
    };
  }
  return (
    <form action={action} className="payment-form">
      <h3>{t(payment ? "Edit payment" : "New payment request")}</h3>
      <p className="subtle">
        {t(
          "Expenses and reimbursements, following the Payment Request template.",
        )}
      </p>
      <input type="hidden" name="requestId" value={id} />
      {payment && (
        <>
          <input type="hidden" name="version" value={payment.version} />
          <input
            type="hidden"
            name="changedFields"
            value={JSON.stringify(changedFields)}
          />
          <p className="form-hint">
            {t(
              "Sensitive fields are hidden. Leave them untouched to keep the original values in Google Sheets, or enter replacements to update them.",
            )}
          </p>
        </>
      )}
      <label>
        {t("Requester · 요청자")}
        <input {...field("requester")} required={!payment} maxLength={100} />
      </label>
      <label>
        {t("Recipient · 수취인 (받는사람)")}
        <input {...field("recipient")} required={!payment} maxLength={100} />
      </label>
      <label>
        {t("Bank / payment type · 계좌종류")}
        <input
          {...field("accountType")}
          required={!payment}
          maxLength={100}
          placeholder={t(
            payment
              ? "Leave unchanged, or enter a replacement"
              : "e.g. Bank name or Zelle",
          )}
        />
      </label>
      <label>
        {t("Account / payment ID · 계좌번호")}
        <input
          {...field("accountNumber")}
          required={!payment}
          maxLength={150}
          autoComplete="off"
          spellCheck={false}
        />
      </label>
      <p className="form-hint">
        {t(
          "Stored as text to preserve leading zeros. Visible only to approved organizers and spreadsheet editors. Never enter passwords, PINs, or card security codes.",
        )}
      </p>
      <label>
        {t("Depositor name, if requested · 입금자명")}
        <input {...field("depositorName")} maxLength={100} />
      </label>
      <div className="money-pair">
        <label>
          {t("Amount (USD)")}
          <input
            {...field("amountUSD")}
            type="number"
            min="0.01"
            max="100000000"
            step="0.01"
          />
        </label>
        <label>
          {t("Amount (WON)")}
          <input
            {...field("amountKRW")}
            type="number"
            min="1"
            max="100000000"
            step="1"
          />
        </label>
      </div>
      <p className="form-hint">
        {t(
          "Enter the amount to be paid in each currency. If both fields are used, they represent two amounts, not currency equivalents.",
        )}
      </p>
      <label>
        {t("Purpose · 사유")}
        <textarea {...field("purpose")} required maxLength={500} />
      </label>
      <label>
        {t("Due date · 기한")}
        <input {...field("dueDate")} type="date" />
      </label>
      <label>
        {t("Date requested · 요청일")}
        <input {...field("requestedOn")} type="date" required={!payment} />
      </label>
      <label>
        {t("Notes · 비고")}
        <textarea {...field("notes")} maxLength={2000} />
      </label>
      <label>
        {t("Receipt / reference")}
        <input
          {...field("reference")}
          maxLength={500}
          placeholder={t(
            payment
              ? "Leave unchanged, or enter a replacement"
              : "Transaction reference or restricted receipt link",
          )}
        />
      </label>
      <button className="button" disabled={pending || !id}>
        {t(
          pending
            ? "Saving…"
            : payment
              ? "Save changes"
              : "Save payment request",
        )}
      </button>
      <p role="status" className={state.error ? "error" : "success"}>
        {t(state.error || state.success)}
      </p>
    </form>
  );
}
export function InitializeButton() {
  const t = useT();
  const [state, action, pending] = useActionState(initialize, {});
  return (
    <form action={action}>
      <button className="button" disabled={pending}>
        {t(pending ? "Preparing…" : "Enable template tracking")}
      </button>
      <p role="status" className={state.error ? "error" : "success"}>
        {t(state.error || state.success)}
      </p>
    </form>
  );
}
export function DeletePaymentForm({
  payment,
  onCancel,
}: {
  payment: WebsitePayment;
  onCancel: () => void;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(remove, {});
  return (
    <form action={action} className="payment-actions">
      <h3>{t("Delete payment?")}</h3>
      <p>
        <strong>{payment.purpose}</strong> · {payment.recipient}
      </p>
      <p>
        {t(
          "This removes the payment from the dashboard and Google Sheet. This cannot be undone in the portal.",
        )}
      </p>
      <input type="hidden" name="id" value={payment.id} />
      <input type="hidden" name="version" value={payment.version} />
      <input type="hidden" name="confirmed" value="yes" />
      <div className="ledger-actions">
        <button className="button danger" disabled={pending}>
          {t(pending ? "Deleting…" : "Delete payment")}
        </button>
        <button
          type="button"
          className="button secondary"
          disabled={pending}
          onClick={onCancel}
        >
          {t("Cancel")}
        </button>
      </div>
      <p role="status" className={state.error ? "error" : "success"}>
        {t(state.error || state.success)}
      </p>
    </form>
  );
}

export function QuickCompleteButton({ payment }: { payment: WebsitePayment }) {
  const t = useT();
  const done = payment.status === "Completed";
  const [state, action, pending] = useActionState(
    done ? markAwaitingPayment : completeToday,
    {},
  );
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (
          done &&
          !window.confirm(t("Change this payment back to awaiting payment?"))
        )
          event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={payment.id} />
      <input type="hidden" name="version" value={payment.version} />
      <button
        className={`button secondary ${done ? "payment-completed" : ""}`}
        disabled={pending}
        title={t(
          done
            ? "Change this payment back to awaiting payment."
            : "Records today's completion date in Korea time.",
        )}
      >
        {t(pending ? "Saving…" : done ? "Completed" : "Mark Complete")}
      </button>
      {state.error && (
        <p role="alert" className="error">
          {t(state.error)}
        </p>
      )}
    </form>
  );
}
