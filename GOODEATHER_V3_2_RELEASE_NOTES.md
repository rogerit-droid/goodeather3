# GoodEather v3.2 — Local routes, Vietnam lunar calendar and official hazard feeds

> **Historical release notes.** The official-bulletin RSS ingestion, GDACS
> warning feeds, donation/SePay features, Windy iframe, and self-generated
> storm/cold-surge warnings described below were **removed on 2026-12-12** for
> legal-risk reasons. The current app is a lookup/link tool; see
> [`VERCEL_FIX_NOTES.md`](./VERCEL_FIX_NOTES.md) and
> [`DEVELOPMENT_STATUS.md`](./DEVELOPMENT_STATUS.md). Official warnings must
> follow the competent national meteorological authority.

## What changed

- Preserved the existing nine location-background WebP assets and added 34 unique AI-generated regional landscape illustrations, one per province/city ID in `src/data/provinces34.ts`. These are decorative illustrations, not documentary photographs of exact landmarks.
- Added sign-out in the main account navigation and a separate sign-out action in the Admin dashboard. Logout now proceeds even if writing the activity log fails.
- Replaced the approximate 29-day lunar-date anchor with the Vietnamese UTC+7 astronomical new-moon / solar-longitude conversion algorithm. Smoke-tested known Lunar New Year dates: 2024-02-10, 2025-01-29, and 2026-02-17 all resolve to lunar 1/1.
- Added a lunar-calendar / traditional zodiac reference panel. It is explicitly cultural/entertainment content, not a scientific prediction or a full Zi Wei chart. Birth hour and gender are collected for context but are not yet used for star placement.
- Added official-bulletin RSS ingestion for tropical cyclones, cold surges, heavy rain, flood and flash-flood/landslide bulletins. The RSS URLs were published by the national meteorological agency's RSS page. The refresh button bypasses the five-minute in-process cache.
- Kept GDACS cyclone monitoring and Open-Meteo weather/model data as separate feeds. UI should display source and fetched time; absence of a GDACS cyclone is not a substitute for official local warnings.
- Added a live CAMS/Open-Meteo air-quality model sync card. Values are model nowcast/forecast outputs, not certified local sensor measurements.
- Added on-demand road-distance lookup: OpenStreetMap Nominatim resolves the destination; OSRM calculates a road route; Google Maps opens the resolved destination coordinates. If a destination cannot be resolved, no distance is shown.
- Traffic density and speed values remain explicitly marked as heuristic estimates; the Google Maps traffic layer opens separately for current traffic visualization.
- Retained the Vercel bundled backend import (`dist/server.mjs`) and existing Vercel build wiring.

## Important accuracy and operational limits

- Province coordinates in the current province dataset are representative reference coordinates, not the user’s live GPS location or a guaranteed city-hall entrance. Each route card names that origin reference.
- Nominatim and the public OSRM demo are best-effort community services, not a production SLA. Nominatim requests are throttled per running process and cached for six hours. For high-volume/production usage, configure a paid Google Maps Routes/Places API or self-host geocoding/routing.
- OSRM route duration is a baseline routing estimate and does not include live congestion.
- Google Maps traffic is opened in Google Maps; this application does not scrape Google’s private traffic feed.
- The official RSS feed is the published bulletin channel. It is polled when the app endpoint is requested and cached for five minutes unless a user presses the explicit refresh button. RSS availability/latency is controlled by the issuing agency.
- Open-Meteo air-quality model output has model resolution and update cadence; it is not a street-level sensor.
- The application does not claim future traffic or AQI observations. Future values remain model estimates and are labelled accordingly.

## Validation performed

- TypeScript/TSX syntax transpilation passed for the source tree.
- Lunar calendar smoke tests passed for the three known Lunar New Year dates above.
- Verified 34 province background files exist and the original background files remain present.
- A full `npm install`, dependency-aware TypeScript check and production Vite/esbuild build could not be completed in this environment because package installation timed out. Vercel Build Logs must confirm the final deployment build.
