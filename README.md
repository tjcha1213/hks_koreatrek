# HKS Korea Trek

Participant information for the January 3–11, 2027 Seoul / Paju / Busan / Gyeongju trek, plus a restricted organizer portal for outgoing payment requests and reimbursements.

The site uses the supplied logistics workbook and info-session deck. The payment system explicitly follows **Paymet_Log_Template.xlsx → Payment Request**. See [source mapping](docs/source-mapping.md) for source cells, conflicts, and content decisions. Source workbooks, participant records, and account examples are not committed to this public repository.

## Run locally

Requires Node.js 20.9+ and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The public hub works without credentials. Organizer routes and server actions fail closed until Google sign-in and an organizer allowlist are configured.

## Organizer sign-in

1. Create a Google OAuth web client and configure its consent screen. Add approved test users while the OAuth app remains in testing.
2. Register `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Register the equivalent HTTPS callback for production.
3. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and a random `AUTH_SECRET` in `.env.local` or your host's secret settings. Generate the secret with `openssl rand -base64 32`.
4. Set `ORGANIZER_EMAILS` to a comma-separated list of approved Google account email addresses.

Only verified Google accounts on the list may sign in. Every sheet operation checks authorization again. Update the deployed environment and restart/redeploy when changing the list. Contact names on the public hub do not automatically grant access. Never commit credentials or send private keys through chat.

## Connect the supplied payment template

1. Import **Paymet_Log_Template.xlsx** into Google Sheets as a native spreadsheet. Use a dedicated copy and keep sharing restricted.
2. Keep the tab named **Payment Request**, with the original A1:K1 headers below. If you rename the tab, set `GOOGLE_SHEET_TAB` to the exact new name.
3. Enable the Google Sheets API in your Google Cloud project. Create a dedicated service account and share only this spreadsheet with it as an Editor. Human organizers need their own sheet access if they use “Open Google Sheet.”
4. Set `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, and `GOOGLE_PRIVATE_KEY`. The private key may use escaped `\n` line breaks. Do not use `NEXT_PUBLIC_` variables for these settings.
5. Sign in to `/organizers` and choose **Enable template tracking**. This writes headers and audit metadata in **R:Y**, preserving all original **A:Q** cells and formulas. It assigns IDs to existing real requests. R:Y must be empty or already contain this application's metadata.
6. Add a test request in a dedicated test copy. Verify its field mapping, mark it completed after a test transfer record exists, and check the completion date.

### Exact field mapping

| Column | Original header   | Portal field                                        |
| ------ | ----------------- | --------------------------------------------------- |
| A      | 요청자            | Requester                                           |
| B      | 수취인 (받는사람) | Recipient                                           |
| C      | 계좌종류          | Bank / payment type                                 |
| D      | 계좌번호          | Account number / payment identifier, stored as text |
| E      | 입금자명 (요청시) | Depositor name, if requested                        |
| F      | Amount(USD)       | USD amount                                          |
| G      | Amount(WON)       | KRW amount                                          |
| H      | 사유              | Purpose                                             |
| I      | 기한              | Due date, optional                                  |
| J      | 요청일            | Request date                                        |
| K      | 완료일            | Completion date                                     |
| L      | 비고              | Notes                                               |

Additional fields in R:Y: Record ID, Workflow status, Recorded by, Created at, Completed by, Verified by, Verified at, Receipt / reference.

**Migration from the initial prototype:** the earlier `Payments` tab used a different participant-payment schema. Do not rename that tab and assume compatibility. Connect a separate imported copy of the supplied Payment Request template. No automatic conversion of the earlier log is performed.

### Organizer dashboard

The organizer landing page opens directly to the payment dashboard. Two amount bars show total requests and the awaiting-payment/completed split, using navy, amber, and green. The USD/KRW switch keeps currencies separate and shows both currency totals. Status legend buttons and status/currency/search filters narrow the full-width payment log. The default order matches sheet rows from top to bottom. You can also sort by newest, due date, or currency amount. Overdue detection uses the date in Korea and applies only to unpaid requests.

Choose **New request** (or **Add first request**) to open the form. Closing the dialog retains the draft while the page remains mounted. Saving closes the form, refreshes the log, and shows a confirmation. Each row's **View** control shows masked payment details, dates, and the completion action. The mobile layout presents table rows as labeled cards.

### Payment behavior

- This tracks outgoing trek expenses and reimbursements. It does not collect participant fees or transfer money.
- A new request starts as **Requested**. Press **Mark Complete** after payment to record today’s Korea-time date and change it to **Completed**, the final stage. Existing Verified sheet records are read as Completed; historical audit fields are retained.
- Example rows whose requester begins with `(예시)` are excluded, as are rows containing only `완료` markers or summary cells. Example account details are never seeded into the site.
- Existing complete records can be read from the imported sheet. A completion date or a `완료` note implies Completed for records without workflow metadata. Mark Complete can record a missing completion date.
- Required fields on real imported requests must be populated. Invalid rows block loading instead of silently disappearing from financial totals.
- USD and KRW amounts remain separate. If both are populated, both are treated as actual payment amounts, not currency equivalents.
- Account identifiers use explicit string cells, preserving leading zeros. User-entered strings are not evaluated as spreadsheet formulas. Names show only first letters in the website ledger. Account/payment identifiers show only their first letter or digit, and bank details show initials. Receipt references and audit identities remain masked before data reaches client components. Payment purpose and notes remain visible and editable. Original values remain in the restricted Google Sheet. Website edits keep hidden values unchanged unless the organizer explicitly enters replacements; opaque version tokens protect stale edits/deletions without embedding original data.
- Optional conversion uses an organizer-entered comparison rate: `completed USD + completed KRW / KRW-per-USD`. It does not persist a rate or alter original amounts.
- Original template summary formulas in M:P are retained for reference. They contain sample inputs and limited row ranges and **must not be used as current reconciliation totals** without revising them. The portal calculates totals from all valid real requests, excluding examples. Neither the template's sample exchange rate nor its sample budget is adopted as a live setting.

### Refresh and download

The organizer ledger reloads from Google Sheets when opened, after a portal write, and every 60 seconds while the page is visible. **Refresh logs** reloads it on demand. There is no separate browser-only ledger to synchronize.

**Download all logs (.csv)** reads the current sheet on the server after checking organizer access. It includes every real request and all audit columns regardless of search/status filters, with the same masking as the website. Original data is available through Google Sheets, not this CSV. Example rows and original summary cells are excluded. Responses are not cached. Formula-like text is escaped, and account identifiers are prefixed as text for spreadsheet safety; this prefix may appear in applications that do not interpret it. The CSV is an export, not a round-trip import format.

**Download workbook (.xlsx)** opens Google's full-workbook export using the organizer's Google session. That account must also have access to the spreadsheet. This option preserves the source workbook's sheets, examples, and summaries; it differs from the real-log-only CSV export.

### Operational limits

Keep existing request rows in place while the app is in use. Use filter views or a separate reporting tab instead of sorting, inserting, or deleting rows. New requests use the first available request row from row 2 downward, skipping example rows, existing requests, and other notes. A standalone template `완료` marker can be replaced. Only A:L and R:Y are written; M:Q summary cells are preserved. Writers within one server process are serialized to avoid selecting the same available row. Multiple server instances and direct spreadsheet edits still require coordination. Updates locate an ID and then address its row; Sheets does not provide transactional row locking. Concurrent edits of the same request can race. Coordinate initialization and edits among organizers.

The form retains a request UUID when a save fails. A retry after an already-confirmed append does not add another row. Truly simultaneous requests and ambiguous network failures still require checking the sheet before retrying. This is not a transactional ledger or immutable audit trail. Direct sheet editors can change data and metadata. For stronger guarantees, use a database as the primary ledger and export to Sheets.

The portal allows organizers to edit or delete completed requests. Editing payment details preserves the completion date. Do not include passwords, PINs, or card security codes in any field. Maintain restricted access for receipt links and financial records.

## Participant content

Edit `content/trek.ts` for dates, city descriptions, itinerary, team contacts, and FAQs. `app/page.tsx` contains the arrival, accommodation, and fee sections. Current content distinguishes the confirmed trip dates from draft visits, disputed hotel choices, and unresolved train/bus arrangements. The public hub does not expose rosters, room allocations, or private financial records.

The restricted Logistics review tab lists source discrepancies for organizers to resolve. The historical March 2026/Jeju tabs are not part of the current itinerary.

## Interactive participant map

The landing page includes a Leaflet map with OpenStreetMap tiles. `content/locations.ts` contains ten sourced public-place coordinates, planned visit dates, and links to the geographic references. Users can pan/zoom, choose a city/day, select a marker or location-list entry, and open the point in Google Maps. **Show all** resets filters and map bounds.

Every visit remains labeled planned. The Imjingak marker is explicitly a reference point for the Paju/DMZ day, not a confirmed meeting location. Unspecified private meeting venues and hotel locations are excluded. No routing line is drawn because actual transport routes are unconfirmed. Internet access is required for map tiles; location lists and external map links remain available if tile loading fails. Visible OpenStreetMap attribution is retained. Before substantial public traffic, review the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) and provision an appropriate tile provider if needed.

## Deployment and verification

Deploy to a Node.js host supporting Next.js, configure secrets, and register the production OAuth callback. This app requires a server; static GitHub Pages hosting is insufficient.

```sh
npm test
npm run build
npm run typecheck
```

Tests cover authorization matching, the exact source header mapping, amount/date validation, example filtering, initialization preservation, retry behavior, completion transitions and legacy status compatibility, and currency totals. In-memory transport tests do not prove live Google integration. Before launch, test with actual credentials and a dedicated sheet:

- Approved and unapproved Google accounts, plus revoking an existing session via the allowlist.
- Template initialization without changes to A:Q.
- Leading-zero account IDs and text beginning with `=` stored literally.
- USD and KRW requests, completion, and audit fields.
- Sheet/network failures and retry reconciliation.

References: [Auth.js Google provider](https://authjs.dev/getting-started/providers/google), [Google Sheets values API](https://developers.google.com/workspace/sheets/api/guides/values).
