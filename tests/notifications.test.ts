import test from "node:test";
import assert from "node:assert/strict";
import {
  notificationConfig,
  notificationMessage,
  notifyNewRequest,
  type PaymentNotificationSummary,
} from "../lib/notifications";
const payment: PaymentNotificationSummary = {
  requester: "Test Organizer",
  recipient: "Test Vendor",
  purpose: "Bus reservation",
  amountUSD: 1234.5,
  amountKRW: 200000,
  requestedOn: "2026-12-14",
  dueDate: "2027-01-03",
  notes: "Deposit for the group.\nBalance paid later.",
};
const env = {
  RESEND_API_KEY: "re_test_fixture",
  NOTIFICATION_FROM: "HKS Korea Trek <notifications@notify.example.com>",
  NOTIFICATION_EMAILS:
    "one@example.com,two@example.com,three@example.com,four@example.com",
};
const config = () => notificationConfig(env);
test("notifications require exactly four unique valid recipients and a safe sender", () => {
  assert.equal(config().recipients.length, 4);
  for (const patch of [
    { NOTIFICATION_EMAILS: "one@example.com" },
    { NOTIFICATION_EMAILS: env.NOTIFICATION_EMAILS + ",five@example.com" },
    {
      NOTIFICATION_EMAILS:
        "one@example.com,ONE@example.com,two@example.com,three@example.com",
    },
    {
      NOTIFICATION_FROM:
        "Name <sender@example.com>\r\nBcc:attacker@example.com",
    },
    { RESEND_API_KEY: "" },
  ])
    assert.throws(() => notificationConfig({ ...env, ...patch }));
});
test("emails link to the appropriate restricted portal", () => {
  const id = crypto.randomUUID();
  assert.match(
    notificationMessage("payment", id).text,
    /https:\/\/www.hkskoreatrek.com\/organizers/,
  );
  assert.match(notificationMessage("logistics", id).text, /view=logistics/);
  assert.match(
    notificationMessage("test", id).text,
    /No payment or logistics record/,
  );
  assert.throws(() => notificationMessage("payment", "bad-id"));
});
test("payment email summarizes the request with explicit currencies and dates", () => {
  const input = {
    ...payment,
    accountNumber: "PRIVATE-ACCOUNT",
    reference: "PRIVATE-RECEIPT",
  };
  const message = notificationMessage("payment", crypto.randomUUID(), input);
  for (const detail of [
    "Requester: Test Organizer",
    "Recipient: Test Vendor",
    "Purpose: Bus reservation",
    "Amount: 1,234.50 USD + 200,000 KRW",
    "Date requested: 2026-12-14",
    "Due date: 2027-01-03",
    "Status: Awaiting payment",
    payment.notes,
  ])
    assert.ok(message.text.includes(detail));
  assert.ok(!message.text.includes("PRIVATE-"));
  assert.ok(
    !notificationMessage(
      "logistics",
      crypto.randomUUID(),
      payment,
    ).text.includes(payment.purpose),
  );
});
test("payment summary handles single currency, optional dates, and empty notes", () => {
  const text = notificationMessage("payment", crypto.randomUUID(), {
    ...payment,
    amountUSD: null,
    dueDate: "",
    notes: "",
  }).text;
  assert.match(text, /Amount: 200,000 KRW\n/);
  assert.match(text, /Due date: Not specified/);
  assert.ok(!text.includes("Notes:"));
  assert.ok(!text.includes("null"));
});
test("unchanged/retried records never invoke the mail transport", async () => {
  let called = false;
  assert.equal(
    await notifyNewRequest(false, "payment", crypto.randomUUID(), {
      config: () => {
        called = true;
        return config();
      },
    }),
    "skipped",
  );
  assert.equal(called, false);
});
test("transient delivery retries use a stable idempotency key and identical payload", async () => {
  const requests: RequestInit[] = [];
  const result = await notifyNewRequest(true, "payment", crypto.randomUUID(), {
    config,
    payment,
    pause: async () => {},
    fetcher: (async (_url, init) => {
      requests.push(init!);
      return requests.length === 1
        ? new Response("", { status: 503 })
        : Response.json({ id: "message-id" });
    }) as typeof fetch,
  });
  assert.equal(result, "accepted");
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[0].headers, requests[1].headers);
  assert.equal(requests[0].body, requests[1].body);
  const payload = JSON.parse(String(requests[0].body));
  assert.equal(payload.to.length, 4);
  assert.ok(payload.text.includes("Purpose: Bus reservation"));
  assert.ok(!JSON.stringify(payload).includes(env.RESEND_API_KEY));
});
test("permanent rejection and missing configuration do not throw or retry saved requests", async () => {
  let count = 0;
  assert.equal(
    await notifyNewRequest(true, "payment", crypto.randomUUID(), {
      config,
      fetcher: (async () => {
        count++;
        return new Response("", { status: 403 });
      }) as typeof fetch,
    }),
    "failed",
  );
  assert.equal(count, 1);
  assert.equal(
    await notifyNewRequest(true, "payment", crypto.randomUUID(), {
      config: () => {
        throw Error("missing");
      },
    }),
    "failed",
  );
});
test("transport timeout retries are bounded and do not report success", async () => {
  let count = 0;
  const result = await notifyNewRequest(true, "payment", crypto.randomUUID(), {
    config,
    pause: async () => {},
    fetcher: (async () => {
      count++;
      throw Error("timeout");
    }) as typeof fetch,
  });
  assert.equal(result, "failed");
  assert.equal(count, 3);
});
