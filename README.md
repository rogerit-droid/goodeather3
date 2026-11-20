# GoodEather

GoodEather is a bilingual (Vietnamese-first / English) weather and local information PWA for Vietnam.

## Local development

- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure server-side secrets.
- `npm run dev`

## Build and run

- `npm run lint`
- `npm run build`
- `npm start`

## Firebase Authentication setup

1. Open Firebase Console → Authentication → Sign-in method.
2. Enable **Email/Password** and **Google** providers.
3. Add the production domain (for example `goodeathervn.vercel.app`) to Authorized domains.
4. Configure the Firebase web app settings in `firebase-applet-config.json` (this file contains public client configuration, not a server secret).
5. Configure email templates and a verified sender/domain in Firebase Authentication.

The app login uses Firebase email/password and a minimal Google sign-in provider. Google Workspace Gmail/Calendar scopes remain isolated to the optional Workspace integration and are only requested when that feature is used.

## Vercel deployment

The repository now includes `vercel.json` and an Express serverless entry point at `api/index.ts`. Configure environment variables in Vercel Project Settings; never commit API keys, service-account JSON, SePay secrets, or bank account details.

Required for AI features: `GEMINI_API_KEY`.

Optional configuration placeholders are documented in `.env.example`. Firebase email/password and Google providers must be enabled in Firebase Console before end users can authenticate. For isolated Preview testing, set the public `VITE_FIREBASE_CONFIG` build variable to a staging Firebase web config and set matching `FIREBASE_PROJECT_ID` / `FIREBASE_SERVICE_ACCOUNT_JSON` server variables.

## Security notes

The Express app applies bounded JSON parsing, basic security headers, and a per-instance API rate limit. The in-memory limiter is suitable only as a baseline for a single process; production multi-instance deployments should use a shared store (for example Redis/Upstash). Before enabling paid AI endpoints for the public, configure Firebase Admin token verification and enforce authorization on server routes. Do not interpret the health endpoint as a full security audit.

## AI Reader

The AI Reader extracts selectable text from PDF files, runs selectable OCR for Vietnamese/English, English, Japanese, Simplified/Traditional Chinese, Korean, and French/German on scanned PDFs and PNG/JPG/JPEG images, and reads text aloud using the browser/operating-system speech engine. Voice availability, perceived gender, and Northern/Southern accent depend on installed device voices; the UI preference is best-effort and does not synthesize a guaranteed regional voice. OCR language data may be downloaded by Tesseract.js on first use.

## Payment integrations

Donation display is configuration-driven. VietQR requires a bank BIN and account number; the public modal only receives safe display values. SePay supports signed HMAC-SHA256 webhook verification, transaction persistence, idempotent delivery handling, automatic matching, and an admin review path for unmatched transfers. Actual payment confirmation remains inactive until Firebase Admin and SePay credentials are configured. Do not put payment secrets in client-side source code.


## Admin and SePay integration

See [`ADMIN_SEPAY_SETUP.md`](./ADMIN_SEPAY_SETUP.md) for Firebase Admin setup, administrator allowlist, Firestore rules, SePay HMAC webhook setup, and donation reconciliation workflow. Never commit service-account JSON or SePay secrets.


## Account and location presentation
- Signed-in users can sign out from the main navigation bar.
- Forecast, map and station views share a location-aware scenic hero that changes with the selected province.
- Regional background images are illustrative generated artwork stored locally in `public/location-backgrounds/`.
