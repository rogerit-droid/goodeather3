# GoodEather development status

## Current state — reference/link positioning (2026-12-12)

The app is positioned as a **weather lookup and link directory**, not an
"AI weather forecast" or disaster-warning service.

Implemented:

- Removed donation/"ủng hộ dự án" UI, donation modal, admin donation
  reconciliation, SePay integration, and all donation/payment endpoints.
- Removed official-bulletin ingestion and `/api/weather/storms-and-synoptic`.
- Removed the Windy iframe; **Windy is now an outbound link only**. No Windy
  data is embedded, scraped, or re-published.
- Removed self-generated storm/cold-surge/synoptic narratives and official
  flood-alarm labels. Remaining indicators are labelled **model reference**.
- Added `OfficialSourcesPanel` with outbound links to **Windy**, Open-Meteo and
  GDACS, plus an explicit disclaimer that values are reference information, not
  official forecasts from any meteorological agency.
- Neutralized `/api/weather/ai-consult` and `/api/weather/grounding-brief`;
  `POST /api/weather/generate-bulletin` returns HTTP 410.
- `/api/weather/smart-qa` no longer asserts warning status and directs users to
  Windy for a visual reference and to the competent authorities for official
  information.
- Updated page title, meta description, PWA manifest, in-app header copy and
  scenario presets to describe a lookup/reference tool.
- Unknown `/api/*` routes return JSON 404.
- Deleted dead/risky components: `DonateModal`, `StormAndColdSurgePanel`,
  `AIConsultantModal`, `GoogleWorkspaceModal`, `OfficialBulletinModal`,
  `SevereWeatherNotificationModal`, `SynopticBanner`, `AdviceAndHolidayBanner`,
  `src/server/sepayApi.ts`, `src/data/stormsAndColdAir.ts`,
  `src/utils/severeWeatherAlerts.ts`.

## Verification performed (local)

- `npx tsc --noEmit` → 0 errors.
- `npm run build` → success; `dist/server.mjs` ~140 KB, Vite static build in
  `public/`.
- Local production server:
  - `/`, `/api/health`, `/api/weather/live`, `/api/weather/provinces-live`,
    `/api/weather/data`, `/api/transport/live-schedule` → 200
  - `/api/weather/storms-and-synoptic`, `/api/donate/config`,
    `/api/sepay/webhook` → 404
  - `POST /api/weather/generate-bulletin` → 410
  - `POST /api/weather/ai-consult`, `POST /api/weather/grounding-brief` →
    disclaimer/link JSON
- Built bundle checked: no donation strings, no `storms-and-synoptic`, no
  Windy iframe URL, no self-generated warning labels; Windy link and
  reference-only disclaimer present.

## Deployment

- Production **has** been redeployed via `npx vercel deploy --prod`
  (2026-12-12, deployment `dpl_aXw4yExnydMjACFW6VgEyRMDQKoa`) and aliased to
  `https://goodeathervn.vercel.app`. Production endpoints and the served bundle
  were re-verified.
- The public repository `rogerit-droid/goodeather3` **has been updated**
  (2026-12-12, commit `f396ac0`, remote `main` matches local HEAD). The earlier
  Android-root layout and old ZIP were replaced with the web app source.
- The Vercel project itself is still linked to the separate private
  `tranthanh071990qt-sketch/GoodEather-v3.2.1-Weather-Forecast-Vercel-Fix`
  repository. Re-point Vercel at `goodeather3` (or disconnect Git) in the
  Vercel dashboard so a Git-triggered rebuild cannot restore the old code.

## Not yet done / requires action

- Re-point the Vercel Git integration at `rogerit-droid/goodeather3` (or
  disconnect Git) so a Git-triggered rebuild cannot restore the old code.
- Public operation in Vietnam may require an ICP licence for a general
  electronic information page. Decide between public operation (with licence
  assessment) and private/login-only mode. A private mode lowers exposure but
  does not remove all obligations.
- Firebase Console must enable Email/Password and Google providers, configure
  authorized domains and email templates. Restrict the public Firebase API key
  by allowed domains/APIs in Google Cloud.
- Firebase Admin server-side ID-token verification, persistent activity logs,
  admin role/permission management and AI quota/cost ledger remain incomplete.
  Do not enable paid AI routes for public use without server-side
  authentication/authorization.
- The AI Reader relies on native browser/device TTS voices; voice choices are
  best-effort.

## Historical notes

- Earlier iterations added official RSS ingestion, GDACS feeds, donation/SePay
  support and self-generated storm/synoptic warnings. Those features were
  removed for legal-risk reasons and must not be re-enabled without reviewing
  Vietnamese meteorological law, licensing, and the terms of any data source.
- `GOODEATHER_SOURCE_AUDIT.md` is a historical audit retained for context.
