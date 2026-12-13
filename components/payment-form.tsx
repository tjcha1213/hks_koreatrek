"use client";
import { useActionState } from "react";
import { addPayment, verify } from "@/app/organizers/actions";
export function PaymentForm() {
  const [state, action, pending] = useActionState(addPayment, {});
  return (
    <form action={action} className="payment-form">
      <h3>Record a payment</h3>
      <p className="subtle">
        Record money received. This form does not charge participants.
      </p>
      <label>
        Participant name
        <input name="participant" required maxLength={100} />
      </label>
      <label>
        Email
        <input name="email" type="email" required maxLength={254} />
      </label>
      <label>
        Amount
        <input name="amount" type="number" min="0.01" step="0.01" required />
      </label>
      <label>
        Currency
        <select name="currency">
          <option>USD</option>
          <option>KRW</option>
        </select>
      </label>
      <label>
        Payment date
        <input name="paidOn" type="date" required />
      </label>
      <label>
        Payment method
        <select name="method">
          {["Bank transfer", "Venmo", "Zelle", "Cash", "Other"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <label>
        Transaction reference
        <input name="reference" maxLength={200} />
      </label>
      <label>
        Notes
        <textarea
          name="notes"
          maxLength={1000}
          placeholder="Do not enter bank account or card details."
        />
      </label>
      <button className="button" disabled={pending}>
        {pending ? "Saving…" : "Save to Google Sheets"}
      </button>
      <p role="status" className={state.error ? "error" : "success"}>
        {state.error || state.success}
      </p>
    </form>
  );
}
export function VerifyButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(verify, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button disabled={pending} className="button secondary">
        {pending ? "Verifying…" : "Verify"}
      </button>
      <span role="status" className="error">
        {state.error}
      </span>
    </form>
  );
}
