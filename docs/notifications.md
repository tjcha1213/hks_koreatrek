# Organizer email notifications

Resend is called after a newly created payment request or logistics item has been confirmed saved to Google Sheets. Edits, deletions, completion, follow-up logs, and duplicate submissions do not trigger email. Four distinct recipients receive the same notification. The server constructs the sender and recipients from environment variables; neither can be provided by a request form.

Production configuration:
- `RESEND_API_KEY`: Resend sending key, stored as a secret.
- `NOTIFICATION_FROM`: sender on the verified domain, e.g. `HKS Korea Trek <notifications@notify.hkskoreatrek.com>`.
- `NOTIFICATION_EMAILS`: exactly four distinct email addresses separated by commas.

The build validates syntax and recipient count without printing secrets or sending email. Domain authorization and actual delivery are verified through the organizer-only **Email notifications → Send test email to all four organizers** control. The test creates no payment/logistics record. Resend acceptance is not proof of inbox delivery; check Resend delivery events and each recipient's inbox/spam folder.

Payment emails contain the requester, recipient, purpose, separate USD/KRW amounts, request date, due date, notes when provided, and Awaiting payment status. Bank/account identifiers and receipt links are excluded. All emails include a reference ID and restricted portal link; logistics emails remain a brief new-item alert. The sender is outbound-only and messages direct responses to the portal; no inbound mailbox or Reply-To is configured.

Sending is awaited after the save, with at most three attempts for timeouts, network errors, rate limits, and server errors. All attempts reuse a stable Resend idempotency key and identical payload. Resend deduplicates keys for 24 hours. Duplicate form saves are skipped at the persistence layer, including payment append retries inside the local write lock.

If sending cannot be confirmed, the saved request remains intact and a visible notice asks the organizer to inform the team directly. This is immediate best-effort delivery, not a durable mail queue: there are no scheduled retries after the attempts finish, and a process interruption between saving and sending can miss an email. Records already present before activation are not backfilled. Retrying a saved request does not resend its email. Do not resubmit a payment to troubleshoot email.

Tests use mocked mail responses and in-memory sheet fixtures; automated builds and tests send no email. Google Sheets permissions, organizer authorization, and email-recipient settings remain separate.
