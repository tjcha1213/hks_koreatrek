"use client";
import { useT } from "@/components/language-provider";
import { useActionState, useEffect, useState } from "react";
import {
  addPayment,
  complete,
  initialize,
  verify,
} from "@/app/organizers/actions";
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
  notes: "",
  reference: "",
};
export function PaymentForm({ onSaved }: { onSaved?: () => void }) {
  const t = useT();
  const [state, action, pending] = useActionState(addPayment, {});
  const [draft, setDraft] = useState(blank);
  const [id, setId] = useState("");
  useEffect(() => {
    setId(crypto.randomUUID());
  }, []);
  useEffect(() => {
    if (state.success) {
      setDraft(blank);
      setId(crypto.randomUUID());
      onSaved?.();
    }
  }, [state, onSaved]);
  function field(name: keyof typeof blank) {
    return {
      name,
      value: draft[name],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => setDraft((d) => ({ ...d, [name]: e.target.value })),
    };
  }
  return (
    <form action={action} className="payment-form">
      <h3>{t("New payment request")}</h3>
      <p className="subtle">
        {t(
          "Expenses and reimbursements, following the Payment Request template.",
        )}
      </p>
      <input type="hidden" name="requestId" value={id} />
      <label>
        {t("Requester · 요청자")}
        <input {...field("requester")} required maxLength={100} />
      </label>
      <label>
        {t("Recipient · 수취인 (받는사람)")}
        <input {...field("recipient")} required maxLength={100} />
      </label>
      <label>
        {t("Bank / payment type · 계좌종류")}
        <input
          {...field("accountType")}
          required
          maxLength={100}
          placeholder={t("e.g. Bank name or Zelle")}
        />
      </label>
      <label>
        {t("Account / payment ID · 계좌번호")}
        <input
          {...field("accountNumber")}
          required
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
        {t("Notes · 비고")}
        <textarea {...field("notes")} maxLength={2000} />
      </label>
      <label>
        {t("Receipt / reference")}
        <input
          {...field("reference")}
          maxLength={500}
          placeholder={t("Transaction reference or restricted receipt link")}
        />
      </label>
      <button className="button" disabled={pending || !id}>
        {t(pending ? "Saving…" : "Save payment request")}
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
export function CompleteButton({
  id,
  reference,
}: {
  id: string;
  reference: string;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(complete, {});
  const [date, setDate] = useState("");
  const [ref, setRef] = useState(reference);
  return (
    <details>
      <summary>{t("Record completion")}</summary>
      <form action={action} className="payment-actions">
        <input type="hidden" name="id" value={id} />
        <label>
          {t("Completion date")}
          <input
            type="date"
            name="completedOn"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
        <label>
          {t("Receipt / reference")}
          <input
            name="reference"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            maxLength={500}
          />
        </label>
        <span className="subtle">
          {t("Use after the actual payment has been made.")}
        </span>
        <button disabled={pending} className="button secondary">
          {t(pending ? "Saving…" : "Mark completed")}
        </button>
        <span role="status" className={state.error ? "error" : "success"}>
          {t(state.error || state.success)}
        </span>
      </form>
    </details>
  );
}
export function VerifyButton({ id }: { id: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(verify, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button disabled={pending} className="button secondary">
        {t(pending ? "Verifying…" : "Verify payment")}
      </button>
      <p role="status" className={state.error ? "error" : "success"}>
        {t(state.error || state.success)}
      </p>
    </form>
  );
}
