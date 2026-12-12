# GoodEather — Vercel routing, live weather, and legal-remediation notes

## Why the live site showed stale/synthetic weather

The deployment worked as a static site, but `/api/health` and single-segment
`/api/*` paths reached Express while every nested path such as
`/api/weather/live` or `/api/weather/provinces-live` returned Vercel's
`NOT_FOUND` before reaching the function.

Vercel's filesystem routing does not treat `api/[...path].ts` as a catch-all for
plain (non-Next.js) functions. It only matches a single segment. As a result the
browser's live-weather requests failed and the UI fell back to the synthetic
seasonal model.

## Vercel routing fix (retained)

- The project relies on Vercel's **zero-config Express** support:
  `server-app.ts` is bundled into `dist/server.mjs`, `package.json`
  `"main"` points at the bundle, and Vercel turns it into one function.
  Every request, including multi-segment API paths, reaches Express with the
  original URL. Building the entrypoint ourselves is required: when Vercel
  compiles `server.ts` directly it emits extensionless ESM imports that Node
  cannot resolve, so the function crashes with `ERR_MODULE_NOT_FOUND`.
- `vercel.json` pins `"framework": "express"` and the build command, so Vercel
  no longer treats this as a static-only Vite deployment.
- Removed the `api/index.ts` and `api/[...path].ts` entrypoints. They are
  unnecessary under the Express preset and caused the routing mismatch.
- Vite builds the complete site into `public/`, which Vercel serves from its CDN
  for Express projects. Source static assets live in `static/`
  (`publicDir: 'static'`, `build.outDir: 'public'`).
- Vite emits stable asset filenames (`assets/index.js`, `assets/index.css`,
  `assets/pdf.js`, …). Vercel gathers the uploaded static file list before the
  build command runs; content-hashed names created during the build would then
  be missing when Vercel packages the deployment. Stable names are rebuilt at
  the exact same paths. The built `public/` directory is committed for the same
  reason.
- `server-app.ts` local production serving prefers `public/` and falls back to
  `dist/` for older checkouts.
- On Vercel the bare `/` URL is routed to the Express function rather than
  being resolved to `public/index.html`, so the server serves that file itself
  (`vercel.json` includes it in the function via
  `"includeFiles": "public/index.html"`). Other static files (`/assets/*`,
  `/manifest.json`, `/sw.js`, background images) are served from the CDN.
- Unknown `/api/*` routes now return a JSON 404 instead of falling through to
  the SPA shell, so removed endpoints are detectable.

## Live-weather correctness (retained)

- All Open-Meteo requests use `timezone=Asia/Ho_Chi_Minh`.
- Server defaults no longer hard-code `2026-10-06`; they use the current
  Vietnam date.
- The browser uses Vietnam time for "today"/"now" regardless of the visitor's
  device timezone (`src/utils/vietnamTime.ts`).
- Live telemetry responses include `timezone` and `fetchedAt`, and the UI shows
  the last update time.
- `/api/weather/live` and `/api/weather/provinces-live` send cache headers that
  keep data fresh (60s browser / 5 min CDN, with stale-while-revalidate).
- The frontend refreshes live data every 10 minutes while a tab stays open and
  bypasses the browser cache with `cache: 'no-store'`.
- If the serverless API is unreachable, the UI fetches the same
  Open-Meteo/CAMS/Marine observations directly from the browser
  (`src/utils/openMeteoLive.ts`) instead of silently showing synthetic values.
- Live hourly values override the synthetic fallback in
  `mergeLiveTelemetryIntoHourly`, including temperature, rain, wind, humidity,
  pressure, AQI and WMO condition.

## Legal-risk remediation (2026-12-12)

The app was re-positioned from an "AI weather forecast / warning" product to a
lookup/link tool.

- Removed the donation "ủng hộ dự án" section, donation modals, admin donation
  reconciliation, SePay integration and all donation/payment endpoints
  (`/api/donate/config`, `/api/sepay/webhook`, related admin routes).
- Removed official-bulletin RSS ingestion, GDACS feed synthesis, and the
  `/api/weather/storms-and-synoptic` endpoint. No official bulletin is fetched,
  copied, summarized, delayed, or re-displayed.
- Removed the Windy iframe and storm/cold-surge map layers. Windy is now an
  outbound link only.
- Removed self-generated storm/cold-surge/synoptic narratives and official
  flood-alarm labels from the data layer and UI. Remaining indicators are
  explicitly labelled as **model reference**, not official warnings.
- Added `OfficialSourcesPanel` with outbound links to **Windy**, Open-Meteo and
  GDACS plus a prominent reference-only disclaimer.
- Neutralized `/api/weather/ai-consult` and `/api/weather/grounding-brief` to
  return disclaimers and reference links; `/api/weather/generate-bulletin`
  returns HTTP 410 (removed). `/api/weather/smart-qa` no longer asserts
  warning status and directs users to Windy for a visual reference and to the
  competent authorities for official information.
- Updated page title, meta description, manifest, in-app header copy and
  scenario presets to describe a lookup/reference tool.

## Local validation

- `npx tsc --noEmit` completes with no errors.
- `npm run build` completes; the server bundle is `dist/server.mjs`.
- Local production server verified:
  - `/` → 200 (app shell)
  - `/api/health` → 200
  - `/api/weather/live` → 200 with real Open-Meteo values
  - `/api/weather/provinces-live` → 200 with all 34 provinces
  - `/api/weather/data` → 200 (synoptic fields neutralized)
  - `/api/transport/live-schedule` → 200
  - `/api/weather/storms-and-synoptic` → 404
  - `/api/donate/config` → 404
  - `/api/sepay/webhook` → 404
  - `POST /api/weather/generate-bulletin` → 410
  - `GET /api/weather/ai-consult` and `grounding-brief` → 404 (POST only;
    POST returns disclaimer/link JSON)
  - `/assets/index.js`, `/assets/index.css`, `/manifest.json`, `/sw.js` → 200

## Production status

- Deployed with `npx vercel deploy --prod` on 2026-12-12
  (deployment `dpl_aXw4yExnydMjACFW6VgEyRMDQKoa`) and aliased to
  `https://goodeathervn.vercel.app`.
- Production re-tested: `/`, `/api/health`, `/api/weather/live`,
  `/api/weather/provinces-live`, `/api/weather/data`,
  `/api/transport/live-schedule`, `/manifest.json`, `/assets/index.js` → 200;
  `/api/weather/storms-and-synoptic`, `/api/donate/config`,
  `/api/sepay/webhook` → 404; `POST /api/weather/generate-bulletin` → 410.
- The production JS bundle contains no NCHMF/donation/SePay/storm-feed/
  Windy-iframe strings and does contain the Windy link and reference-only
  disclaimer.
- The source has been pushed to `rogerit-droid/goodeather3` (commit `f396ac0`),
  replacing the old Android-root layout.
- The Vercel project is still connected to the separate private/404 repository
  `tranthanh071990qt-sketch/GoodEather-v3.2.1-Weather-Forecast-Vercel-Fix`,
  which has **not** been updated. A Git-triggered rebuild would restore the old
  code until Vercel is re-pointed at `goodeather3` or the Git integration is
  disconnected.
