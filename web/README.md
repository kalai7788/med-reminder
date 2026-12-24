# MediTrack Web

A responsive medication organiser for individuals and families. This standalone React and Node.js implementation uses a new SQLite database. It does not read, modify or migrate previous Firebase accounts or reminders.

## Try it locally

Install Node.js 24 with npm. From this directory run

```bash
npm ci
npm test
npm start
```

Open http://127.0.0.1:4173 and explore the demo or create a test account. The tests build the production website first. For development use npm run dev to rebuild and start the server. Use the Node server for the API, not a static file server. The optional VITE_DEMO=1 build starts in sample mode for private previews. Demo edits disappear on refresh.

## Walkthrough

- Add a medicine with times, days, stock, instructions and a photo. Check the calendar, log a dose as taken or skipped, snooze a reminder or undo a mistaken entry. Stock estimates depend on accurate logs.
- Track appointments and refills. Review weekly or monthly history and print to PDF using the browser. Treat printed reports and QR codes as sensitive.
- Add a document. English and Tamil image text recognition runs locally in the browser. Check extracted text against the original. Never rely on OCR for dosing.
- Try the Tamil interface, large text, dark mode and time zone tools. Some labels remain English. Speech support depends on browser voices.
- With two test accounts in separate browser profiles, generate a one-use invitation, redeem it, verify read or manage permissions and revoke access. Never post invitation codes publicly. Revocation cannot recall copies already saved.
- Optional offline storage is for private devices only. Reconnect to sync and verify logs before relying on them. Local browser storage is unencrypted.

## Operating the server

Use test data only pending a privacy and security review. Run a single supervised Node process with a persistent, access-controlled data directory. Back up data/meditrack.sqlite using a SQLite-aware backup method. The database and uploads are not encrypted by the application. Set HOST (default 127.0.0.1), PORT (default 4173) and ORIGIN (exact external HTTPS origin without trailing slash) in the server environment behind a same-origin HTTPS reverse proxy. Serve at the site root. Keep secrets outside Git and client build variables.

External delivery is optional. Configure these environment variables before startup and enable preferences in the website. Do not use real recipients until you have verified account ownership, destination and consent. Signup does not verify email ownership.

- Email and weekly summaries require SMTP_URL and MAIL_FROM.
- WhatsApp requires WA_URL (Meta messages endpoint), WA_TOKEN, WA_TEMPLATE (approved generic template without parameters) and optionally WA_LANGUAGE.
- VERIFIED_RECIPIENTS is a comma-separated allowlist. Use an email for mail and email:+countrycodephone for WhatsApp. Example `test@example.org,test@example.org:+15555550100`.
- Browser push requires VAPID_PUBLIC, VAPID_PRIVATE and VAPID_CONTACT. Grant notification permission on HTTPS or localhost.

The scheduler needs a running server. Browser-only prompts need an active page. Delivery can be delayed or fail. Unconfirmed means no log was received, not proof a dose was missed. This is a tracking aid, not medical advice or an emergency alert system. No live notification providers have been tested.

## GitHub

The optional Bash helper in the extracted archive creates a temporary clone and pushes a new meditrack-web branch with the website in web/. It requires authenticated Git write access. It leaves main unchanged. Review the branch before merging. Do not include local database files or credentials.
