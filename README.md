# GoodEather

GoodEather is a bilingual (Vietnamese-first / English) weather **lookup and link directory** PWA for Vietnam. It displays reference values from public weather models and links visitors to official sources. It is **not** a forecasting service and does **not** issue or re-publish disaster warnings.

## What the app does and does not do

- **Does:** let users look up model-reference weather values (temperature, rain, wind, AQI, marine values) and practical local information for Vietnam's 34 post-merger provinces/wards; show a clearly-labelled early hazard watch digest (GDACS/USGS notifications + Open-Meteo model indicators); switch map imagery between administrative, NASA GIBS satellite, terrain, rain and temperature views; provide outbound links to official sources.
- **Does not:** publish official forecasts, emergency dispatches, or disaster risk levels; scrape, copy, summarize, or re-display official bulletins; assert that a storm, tropical depression, or cold surge is or is not occurring.
- Values shown are **model references only**, not official forecasts from any meteorological agency. For a visual forecast, open **Windy** (<https://www.windy.com/>); for official information, follow the competent authorities.
- Global disaster information from GDACS and model visualizations are third-party references only, not national warnings.

## Local development

- Node.js 20+
- `npm install`
- Copy `.env.example` to `.env` and configure server-side secrets.
- `npm run dev`

## Build and run

- `npm run lint` (TypeScript type-check)
- `npm run build` (Vite build + esbuild server bundle)
- `npm start`

## Data sources and attribution

- **Open-Meteo** (ECMWF / GFS / ICON model output, CAMS air quality, Marine API) — model-reference values, not official forecasts. Attribution to Open-Meteo and the underlying model centres is retained in the UI and API payloads.
- **OpenStreetMap / Nominatim** — geocoding and road-distance lookups where available.
- **Windy** — outbound link only; the app does not embed a Windy iframe, scrape its data, or present it as an official warning.
- **GDACS / USGS** — public-domain hazard notifications for the Vietnam / East Sea window are fetched server-side and displayed with source attribution, a link to the original report, and an explicit “not an official warning” disclaimer. GoodEather never rewrites them into its own warnings or risk levels.
- **NASA EOSDIS GIBS** — public-domain Blue Marble (satellite-derived global mosaic) and ASTER relief imagery used as optional base layers and as the satellite backdrop of the 34-province vector map.
- Official bulletins are not ingested. The app does not scrape, summarize, or re-display them.

## Firebase Authentication setup

1. Open Firebase Console → Authentication → Sign-in method.
2. Enable **Email/Password** and **Google** providers.
3. Add the production domain (for example `goodeathervn.vercel.app`) to Authorized domains.
4. Configure the Firebase web app settings in `firebase-applet-config.json` (public client configuration, not a server secret).
5. Configure email templates and a verified sender/domain in Firebase Authentication.

The app login uses Firebase email/password and a minimal Google sign-in provider. Google Workspace Gmail/Calendar scopes remain isolated to the optional Workspace integration and are only requested when that feature is used.

## Vercel deployment

The project root is the web app. Vercel deploys it with the **Express** framework preset:

- `server-app.ts` is bundled by esbuild into `dist/server.mjs`; `package.json` points Vercel at that bundle (`"main": "dist/server.mjs"`). Vercel runs it as a single Function, and every request (including multi-segment paths such as `/api/weather/live`) reaches Express with its original URL. Using the bundle avoids Vercel transpiling the TypeScript entrypoint itself, which drops file extensions from relative ESM imports.
- `npm run build` runs Vite and writes the complete static site to `public/` (source assets live in `static/`). Vercel serves `public/**` from its CDN. The built `public/` directory is committed so the PWA is available even if a deployment only serves repository static files.
- `vercel.json` pins `"framework": "express"` so Vercel does not mistake the project for a static Vite-only site. It also includes `public/index.html` in the function because the bare `/` URL is routed to Express, and the server serves that file.
- There is no `api/` directory. Under the Express preset, a single function handles all API routes.

Deployment steps:

1. Push the project contents to the repository root on `main`.
2. In Vercel, set **Framework Preset** to **Express** (or leave `vercel.json` to enforce it) and **Build Command** to `npm run build`.
3. Configure environment variables in Vercel Project Settings; never commit API keys or service-account JSON.

You can also deploy directly from this folder without Git:

```bash
npx vercel link --project goodeather-v3.2.1-weather-forecast-vercel-fix
npx vercel deploy --prod
```

Do not upload `.env.local`, `node_modules/`, `.vercel/`, or `dist/`; Vercel builds those during deployment.

Required for the optional AI-assisted Q&A: `GEMINI_API_KEY`. When unset, the app falls back to Open-Meteo reference values plus official links.

Optional configuration placeholders are documented in `.env.example`. Firebase email/password and Google providers must be enabled in Firebase Console before end users can authenticate. For isolated Preview testing, set the public `VITE_FIREBASE_CONFIG` build variable to a staging Firebase web config and set matching `FIREBASE_PROJECT_ID` / `FIREBASE_SERVICE_ACCOUNT_JSON` server variables.

## Compliance and legal notes

- The app is positioned as a **lookup/link tool**, not a weather-forecast or disaster-warning service. A persistent disclaimer states that values are reference information, not official forecasts.
- Donation/payment features, admin donation reconciliation, and SePay endpoints have been removed.
- Self-generated storm, cold-surge, and synoptic status labels and official flood alarm levels have been removed or relabeled as model references.
- Windy remains an outbound link only. GDACS/USGS notifications are third-party public-domain content shown verbatim with attribution; official Vietnamese bulletins are not ingested. Do not add scrapers or AI summarization of official bulletins without reviewing Vietnamese meteorological law and licensing.
- The early hazard watch panel (`/api/weather/hazards`) does not create alerts: it lists source notifications and raw Open-Meteo model indicators, each labelled as reference information.
- The 34-province map offers five view modes (administrative, NASA GIBS satellite, terrain, rain, temperature); satellite and terrain modes use public-domain NASA GIBS imagery.
- Public operation in Vietnam may require an ICP (Internet Content Provider) licence for a general electronic information page; assess this before making the site publicly available. A private/login-only mode reduces exposure but does not eliminate every obligation.
- See `GOODEATHER_SOURCE_AUDIT.md` for the historical audit and the remaining open decisions.

## Security notes

The Express app applies bounded JSON parsing, basic security headers, and a per-instance API rate limit. The in-memory limiter is suitable only as a baseline for a single process; production multi-instance deployments should use a shared store (for example Redis/Upstash). Before enabling paid AI endpoints for the public, configure Firebase Admin token verification and enforce authorization on server routes. Do not interpret the health endpoint as a full security audit.

## AI Reader

The AI Reader extracts selectable text from PDF files, runs selectable OCR for Vietnamese/English, English, Japanese, Simplified/Traditional Chinese, Korean, and French/German on scanned PDFs and PNG/JPG/JPEG images, and reads text aloud using the browser/operating-system speech engine. Voice availability, perceived gender, and Northern/Southern accent depend on installed device voices; the UI preference is best-effort and does not synthesize a guaranteed regional voice. OCR language data may be downloaded by Tesseract.js on first use.

## Account and location presentation

- Signed-in users can sign out from the main navigation bar.
- Forecast, map, and station views share a location-aware scenic hero that changes with the selected province.
- Regional background images are illustrative generated artwork stored locally in `static/location-backgrounds/` and served from `public/location-backgrounds/` after a build.
