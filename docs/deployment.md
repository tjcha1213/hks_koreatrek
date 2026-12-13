# Production deployment

Target: Vercel, Git repository `tjcha1213/hks_koreatrek`, production branch `main`, root directory `.`. The project uses the Next.js preset, `npm ci`, `npm run build`, and Node.js 26.x (matching the validated development runtime).

The participant site and organizer routes require server rendering. Do not use static export or GitHub Pages.

## Production environment

Copy the existing configured values securely into Vercel's Production environment, without committing or printing them:

- AUTH_SECRET
- AUTH_GOOGLE_ID
- AUTH_GOOGLE_SECRET
- ORGANIZER_EMAILS
- GOOGLE_SHEET_ID
- GOOGLE_SHEET_TAB
- GOOGLE_SERVICE_ACCOUNT_EMAIL
- GOOGLE_PRIVATE_KEY

Do not copy the localhost AUTH_URL into production. Auth.js automatically detects Vercel's host; alternatively set AUTH_URL to the final canonical HTTPS origin. Avoid attaching live spreadsheet credentials to untrusted preview deployments.

After the production domain is assigned, add its exact origin and `https://<production-domain>/api/auth/callback/google` to the existing Google OAuth web client. Keep the localhost callback for local development. No changes to the shared spreadsheet or organizer allowlist are needed solely for deployment.

The payment log's write lock is per process, as documented in README.md. Vercel can run multiple instances; simultaneous payment writes still require organizer coordination. Production deployment does not convert the spreadsheet into a transactional database.

## Verify after publishing

- Public routes return successful responses and language selection persists.
- Organizer routes show sign-in to anonymous visitors, with export access restricted.
- An allowlisted organizer completes Google OAuth and reads the linked payment sheet.
- Do not create test payment records in the live sheet just to verify deployment.

References: https://vercel.com/docs/frameworks/full-stack/nextjs ; https://vercel.com/docs/functions/runtimes/node-js/node-js-versions ; https://authjs.dev/getting-started/deployment .
