# Accessing the organizer portal

Local portal: http://localhost:3000/organizers. On a deployed site, use `/organizers` on its domain. Localhost works only on the computer running the site; it is not a shared address for the other organizers.

The supplied spreadsheet ID is saved in this computer's ignored `.env.local`. The sheet itself has not been modified. Service-account access and the Payment Request template have now been verified, and tracking headers have been initialized. Credentials remain local and are not committed to the repository.

## One-time Google setup

The website needs two separate Google capabilities:

1. **Organizer sign-in:** a Google OAuth web client. In Google Cloud, configure the consent screen and create a web application OAuth client. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Add the production equivalent when deployed. Put the client ID in `AUTH_GOOGLE_ID` and the client secret in `AUTH_GOOGLE_SECRET`.
2. **Reading and writing the payment sheet:** enable the Google Sheets API and create a dedicated service account. Share the supplied spreadsheet with its service-account email as an Editor. Put that email in `GOOGLE_SERVICE_ACCOUNT_EMAIL` and its private key in `GOOGLE_PRIVATE_KEY`. Keep the spreadsheet's general access restricted.

Set `ORGANIZER_EMAILS` to the approved organizers' Google-account emails, separated by commas. The local session secret has already been generated. Keep credentials in `.env.local` or the hosting provider's secret settings; do not paste private keys into chat or commit them to GitHub. The site does not automatically inherit access from a ChatGPT Google Drive connection.

## First sign-in

1. Restart the local server after setting environment variables, or redeploy after changing production secrets.
2. Open `/organizers` and select **Continue with Google**.
3. Sign in with an email in `ORGANIZER_EMAILS`.
4. Confirm the sheet tab matches `GOOGLE_SHEET_TAB` (currently `Payment Request`) and preserves the supplied template's A1:K1 headers.
5. Select **Enable template tracking** once. This adds audit headers and IDs in R:Y without moving the template fields.

The portal then supports payment requests, completion, verification, refresh, CSV downloads, and the full-workbook Excel download. For Excel downloads, each organizer also needs direct Google access to the sheet.

For exact field mapping and operational limits, see the [README](../README.md).
