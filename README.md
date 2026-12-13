# HKS Korea Trek

A participant information hub and restricted organizer payment log built with Next.js, Auth.js, and Google Sheets.

## Run locally

Requires Node.js 20.9+ and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The public hub works without credentials; organizer access fails closed until configured. No sample payment records are shipped.

## Organizer sign-in

1. Create a Google OAuth web client in your Google Cloud project. Set up the consent screen and add test users if the app remains in testing.
2. Register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Add the equivalent HTTPS callback for your production domain before deploying.
3. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and a random `AUTH_SECRET` in `.env.local` or the hosting provider's secret settings. Generate the secret with `openssl rand -base64 32`.
4. Set `ORGANIZER_EMAILS` to a comma-separated list of approved Google account email addresses.

Only verified Google accounts on this list may sign in. Every protected read/write also checks the current allowlist, so removing an email blocks its existing sessions after the server environment is updated. Use HTTPS in production. Do not put credentials in Git or send private keys through chat.

## Google Sheets setup

1. Enable the Google Sheets API in your Google Cloud project.
2. Create a dedicated service account and credentials. Share only the payment spreadsheet with the service-account email as an Editor. Keep general access restricted. Give human organizers access separately if they need to open the sheet.
3. Create a tab named `Payments` and put these exact headers in row 1, columns A–N. The following line is tab-separated and can be pasted into A1:

```text
ID	Participant	Email	Amount	Currency	Paid on	Method	Reference	Notes	Status	Recorded by	Created at	Verified by	Verified at
```

4. Set `GOOGLE_SHEET_ID` (the ID between `/d/` and `/edit` in the sheet URL), `GOOGLE_SHEET_TAB`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, and `GOOGLE_PRIVATE_KEY`. The private key can use escaped `\n` line breaks.
5. Sign in and record a test payment, confirm its row in the sheet, then verify it and check the verification columns. Use a dedicated test sheet first.

The app reads the sheet on each organizer-page request. Saves append a row with a UUID and pending status. Verification writes the status and verifier metadata. Values use RAW mode, so user-entered content is not interpreted as spreadsheet formulas. The log records payments received; it does not process transactions or prove bank settlement.

### Operational limits

Keep the data tab append-only: do not sort, insert, or delete rows while the app is in use. Use filter views or a separate reporting tab. Verification addresses the row found during a read; Sheets does not provide transactional row locking, so simultaneous verification of the same record can overwrite verifier metadata. Direct sheet editors can also change audit fields. This is an MVP log, not an immutable accounting ledger. For stronger concurrency, immutable audit history, refunds, installment reconciliation, or automatic duplicate prevention, use a database as the primary ledger and export to Sheets.

After an ambiguous network failure, inspect the sheet before resubmitting; an append may have succeeded even if the response did not arrive. Payment totals are not combined across currencies. Bank-account and card details should not be entered in notes.

## Content and deployment

Edit `app/page.tsx` to supply approved dates, itinerary, payment instructions, and organizer contacts. Existing trip details are explicitly pending or illustrative. The page identifies the trek as student-led and is not presented as an official Harvard University website. Participant information is public; do not publish private rosters, private meeting locations, or personal contact details without deciding their audience first.

Deploy to a Node.js host supporting Next.js, configure the environment variables there, register the production OAuth callback, then run the live integration checks below. This application requires a server and cannot be hosted as a static GitHub Pages site.

## Checks

```sh
npm test
npm run build
npm run typecheck
```

Automated checks cover payment validation, allowlist matching, and sheet field mapping. The production build checks TypeScript. Live Google integration still requires configured credentials and a test sheet. Verify these before launch:

- An unapproved Google account cannot access organizer records.
- An approved organizer can add a payment and see the same values in Sheets.
- Verification records the organizer and timestamp.
- Removed organizers cannot read or write using an existing session.
- Sheet/network errors show failure rather than a false success.

References: [Auth.js Google provider](https://authjs.dev/getting-started/providers/google), [Google Sheets values API](https://developers.google.com/workspace/sheets/api/guides/values).
