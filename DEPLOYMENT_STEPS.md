# Deploying the fixed GoodEather project

## What this package is

The project root is the web app. The old Android/Kotlin project is not part of
this web release. The app is a weather **lookup and link directory**, not a
forecasting or disaster-warning service. Values shown are reference information
from models, not official forecasts. For a visual forecast, the app links to
**Windy** (<https://www.windy.com/>); official information must follow the
competent authorities.

## Vercel settings

- Framework Preset: **Express** (also pinned in `vercel.json`)
- Build Command: `npm run build`
- Install Command: `npm install`
- Output Directory: **leave empty**
- Node.js: 20.x or newer

`server-app.ts` is bundled to `dist/server.mjs`, and `package.json` `"main"`
points Vercel at that bundle. Vercel runs it as one function that receives
every path unchanged, so routes such as `/api/weather/live` work. Vercel
serves the built site from `public/`.

## Replace the GitHub repository contents

The public repository `https://github.com/rogerit-droid/goodeather3.git` has
been updated with this web-app source (commit `f396ac0`, 2026-12-12); the old
Android root + web-app ZIP are gone. The Vercel project, however, is still
connected to a different repository, shown by the CLI as
`tranthanh071990qt-sketch/GoodEather-v3.2.1-Weather-Forecast-Vercel-Fix`
(it may be private/404). Re-point **Settings → Git** at `goodeather3`, or
disconnect Git, before relying on Git-triggered builds.

If Git is available:

```bash
# from this fixed folder
git init
git add -A
git commit -m "Fix Vercel routing, live weather, and legal-risk remediation"
git branch -M main
# use the repository that is connected to the Vercel project
git remote add origin https://github.com/<owner>/<repo>.git
git push --force origin main
```

If Git is not available, use the GitHub web UI:

1. Delete the old files at the repository root.
2. Upload everything from this folder to the repository root.
3. Commit to `main`.

Do not upload `node_modules/`, `.vercel/`, `.env.local`, or `dist/`; the built
`public/` folder is intentionally committed because Vercel serves it directly.

> A direct `vercel deploy --prod` was already run from this folder on
> 2026-12-12 (deployment `dpl_aXw4yExnydMjACFW6VgEyRMDQKoa`) and aliased to
> `https://goodeathervn.vercel.app`. The source is pushed to
> `rogerit-droid/goodeather3` (commit `f396ac0`), but the Vercel project is
> still linked to the old private repository; until it is re-pointed or Git is
> disconnected, a Git-triggered rebuild would restore the old code (including
> removed donation and warning features).

## Redeploy on Vercel

1. Open the existing project:
   https://vercel.com/roger-4dc3/goodeather-v3.2.1-weather-forecast-vercel-fix
2. Confirm **Settings → General → Framework Preset = Express**.
3. Confirm **Settings → Build & Development → Build Command = `npm run build`**
   and **Output Directory** is empty.
4. Trigger **Deployments → Redeploy** (or push to `main`).
5. If the project still has old settings, deleting the local `.vercel/` folder
   and re-linking is not needed for Git-based deployments.

## Environment variables

Set these in Vercel Project Settings → Environment Variables:

- `GEMINI_API_KEY` — optional; enables AI-assisted Q&A (falls back to Open-Meteo
  reference values + official links when unset)
- `APP_URL` — e.g. `https://goodeathervn.vercel.app`
- `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_JSON` — server-side Firebase
- `ADMIN_EMAILS` — comma-separated administrator emails
- `REQUIRE_AUTH_FOR_AI` — optional; require Firebase auth for AI routes

Donation/SePay variables (`SEPAY_*`, `DONATE_*`) are no longer used and have
been removed from `.env.example`. Never commit real secrets. See `.env.example`.

## Verify after deployment

These should all return JSON (not Vercel `NOT_FOUND`):

- `/api/health`
- `/api/weather/live?lat=21.03&lng=105.85&date=YYYY-MM-DD&hour=10&isCoastal=false`
- `/api/weather/provinces-live?date=YYYY-MM-DD&hour=10`
- `/api/weather/data?date=YYYY-MM-DD&lang=vi`
- `/api/transport/live-schedule`

These removed endpoints must return HTTP 404 (JSON):

- `/api/weather/storms-and-synoptic`
- `/api/donate/config`
- `/api/sepay/webhook`

`POST /api/weather/generate-bulletin` must return HTTP 410. `POST
/api/weather/ai-consult` and `POST /api/weather/grounding-brief` must return a
disclaimer/links JSON response, not a generated bulletin.

The weather header should show the live provider name and an "updated HH:mm"
timestamp, and hourly values should match Open-Meteo for the selected province.
The UI must show the official-sources/disclaimer panel, no donation button, no
Windy iframe, and no storm/warning status banners.
