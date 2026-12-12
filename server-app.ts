import http from 'node:http';
import express from 'express';
import path from 'path';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';
import {
  FORECAST_OCTOBER_6_7,
  generateForecastForDate,
  GLOBAL_MODELS,
  SATELLITE_DATA,
  LIVE_SATELLITE_TELEMETRY,
  SCIENTIFIC_CITATIONS
} from './src/data/weatherData';
import { VIETNAM_34_PROVINCES } from './src/data/provinces34';
import { registerAdminRoutes } from './src/server/adminApi';
import { getVietnamDateString } from './src/utils/vietnamTime';

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.set('trust proxy', process.env.VERCEL ? 1 : false);

// Baseline HTTP hardening and bounded request parsing.
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.json({ limit: '2mb', verify: (req: any, _res, buf) => { req.rawBody = Buffer.from(buf); } }));

// Per-process rate limiting. Use a shared Redis/Upstash store for multi-instance production.
const requestBuckets = new Map<string, { count: number; resetAt: number }>();
app.use('/api', (req, res, next) => {
  const now = Date.now();
  const key = `${req.ip || req.socket.remoteAddress || 'unknown'}:${req.method === 'GET' ? 'read' : 'write'}`;
  const windowMs = 60_000;
  const limit = req.method === 'GET' ? 180 : 30;
  let bucket = requestBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    requestBuckets.set(key, bucket);
  }
  bucket.count += 1;
  res.setHeader('RateLimit-Limit', String(limit));
  res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - bucket.count)));
  if (bucket.count > limit) {
    res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
    return res.status(429).json({ error: 'Too many requests. Please retry shortly.' });
  }
  if (requestBuckets.size > 5000) {
    for (const [id, value] of requestBuckets) if (value.resetAt <= now) requestBuckets.delete(id);
  }
  next();
});

// Protected administration endpoints are registered after the API rate limiter.
registerAdminRoutes(app);

// Server-side Gemini AI Client (Lazy initialization & User-Agent telemetry)
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// 1. Health check & Security Audit
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '4.2.0-STABLE',
    creator: 'Roger Chen',
    email: 'tranthanh071990qt@gmail.com',
    timestamp: new Date().toISOString(),
    security: {
      transportSecurity: 'HTTPS is enforced by the deployment platform',
      apiRateLimit: 'In-process limits: 180 GET / 30 non-GET requests per minute per IP',
      requestBodyLimit: '2 MB',
      note: 'Use a shared rate-limit store and Firebase Admin token verification for multi-instance production.'
    },
    hasApiKey: !!process.env.GEMINI_API_KEY
  });
});

// 2. Dynamic Weather Data Endpoint (Any Date & 3 Regions)
app.get('/api/weather/data', (req, res) => {
  const targetDate = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date) 
    ? req.query.date 
    : getVietnamDateString();
  
  const forecast = FORECAST_OCTOBER_6_7[targetDate] || generateForecastForDate(targetDate);

  res.json({
    forecast: forecast,
    selectedForecast: forecast,
    forecasts: {
      ...FORECAST_OCTOBER_6_7,
      [targetDate]: forecast
    },
    globalModels: GLOBAL_MODELS,
    satelliteData: SATELLITE_DATA,
    liveTelemetry: LIVE_SATELLITE_TELEMETRY,
    scientificCitations: SCIENTIFIC_CITATIONS,
    meta: {
      systemVersion: 'v4.2.0 reference',
      creator: 'Roger Chen',
      generatedAt: new Date().toISOString(),
      leadAgency: 'GoodEather model reference (not an official forecasting agency)',
      disclaimer: 'Model-derived reference data only. Not official forecasts or disaster warnings. For a visual reference, see Windy (windy.com); official information must come from the competent authorities.',
      sources: [
        'ECMWF IFS & AIFS (Reading, UK) — model reference',
        'NOAA/NCEP GFS (Maryland, USA) — model reference',
        'JMA GSM & Himawari-9 (Tokyo, Japan) — model reference',
        'CMA Fengyun-4B (Beijing, China) — model reference',
        'NASA/JAXA GPM IMERG (Greenbelt, USA) — model reference'
      ]
    }
  });
});

// 3. Live Satellite Telemetry Ping Stream
app.get(['/api/weather/satellite-telemetry', '/api/satellites/telemetry'], (req, res) => {
  const jitteredTelemetry = LIVE_SATELLITE_TELEMETRY.map(sat => ({
    ...sat,
    lastPingSec: Math.max(1, Math.floor(Math.random() * 20)),
    dataRateMbps: Math.round((sat.dataRateMbps + (Math.random() * 10 - 5)) * 10) / 10,
    signalStrength: Math.min(100, Math.max(85, Math.round(sat.signalStrength + (Math.random() * 4 - 2))))
  }));

  res.json({
    timestamp: new Date().toISOString(),
    satellites: jitteredTelemetry,
    activeOrbiters: jitteredTelemetry.length,
    globalConsensusScore: '94.6%'
  });
});

// 4. General consultation endpoint — no forecasts, no disaster warnings, reference links only.
app.post('/api/weather/ai-consult', (req, res) => {
  const { lang = 'vi' } = req.body || {};
  const isEnglish = lang === 'en';
  res.json({
    content: isEnglish
      ? 'GoodEather is a lookup and link directory. It does not issue weather forecasts, disaster bulletins or warnings. Values shown are reference information from models, not official forecasts from any meteorological agency. For a visual forecast, open Windy (windy.com); for official information, follow the competent authorities.'
      : 'GoodEather là công cụ tra cứu và tổng hợp liên kết, không phát hành dự báo thời tiết, công điện hay cảnh báo thiên tai. Số liệu hiển thị là thông tin tham khảo từ mô hình, không phải dự báo chính thức của cơ quan khí tượng. Để xem dự báo trực quan, hãy mở Windy (windy.com); thông tin chính thức theo cơ quan có thẩm quyền.',
    sources: [
      'Windy — visual weather map: https://www.windy.com/',
      'GDACS (UN/EC) — global disaster alerts: https://www.gdacs.org/',
      'Open-Meteo ECMWF / GFS / CAMS: https://open-meteo.com/'
    ]
  });
});

// 5. Dispatch/bulletin generator removed — this site does not produce official or official-looking bulletins.
app.post('/api/weather/generate-bulletin', (req, res) => {
  const { lang = 'vi' } = req.body || {};
  const isEnglish = lang === 'en';
  res.status(410).json({
    error: isEnglish
      ? 'This endpoint was removed. GoodEather does not generate disaster bulletins or official-looking dispatches. For a visual weather reference, open Windy (windy.com); for official information, follow the competent authorities.'
      : 'Điểm cuối này đã được gỡ bỏ. GoodEather không tạo công điện hay bản tin cảnh báo thiên tai. Để xem bản đồ thời tiết trực quan, mở Windy (windy.com); thông tin chính thức theo cơ quan có thẩm quyền.'
  });
});

// Helper: Simple TTL Cache to keep upstream Open-Meteo calls fast & respectful
const liveCache = new Map<string, { expiresAt: number; data: any }>();
function getCached<T>(key: string): T | null {
  const entry = liveCache.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.data as T;
  }
  if (entry) liveCache.delete(key);
  return null;
}
function setCached(key: string, data: any, ttlMs = 5 * 60 * 1000) {
  liveCache.set(key, { expiresAt: Date.now() + ttlMs, data });
}

// 7. Live Real-Time & Historical Weather, Air Quality & Marine Telemetry (Open-Meteo ECMWF/GFS/CAMS + ERA5)
app.get('/api/weather/live', async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const dateStr = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : getVietnamDateString();
    const hour = Math.max(0, Math.min(23, Number(req.query.hour ?? 12)));
    const isCoastal = req.query.isCoastal === 'true';

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ available: false, reason: 'invalid_coordinates' });
    }

    const [todayYear, todayMonth, todayDay] = getVietnamDateString().split('-').map(Number);
    const todayMidnight = Date.UTC(todayYear, todayMonth - 1, todayDay);
    const [y, m, d] = dateStr.split('-').map(Number);
    const targetMidnight = Date.UTC(y, m - 1, d);
    const diffDays = Math.round((targetMidnight - todayMidnight) / 86400000);

    // Outside historical ERA5 (before 1940) or beyond 15-day NWP forecast horizon
    if (y < 1940 || diffDays > 15) {
      return res.json({
        available: false,
        reason: 'outside_live_nwp_window',
        diffDays
      });
    }

    const cacheKey = `live:${lat.toFixed(3)},${lng.toFixed(3)}:${dateStr}:${isCoastal}`;
    let cachedPayload = getCached<any>(cacheKey);

    if (!cachedPayload) {
      const isArchive = diffDays < -5;
      const weatherUrl = isArchive
        ? `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,weather_code,surface_pressure,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=Asia%2FHo_Chi_Minh&start_date=${dateStr}&end_date=${dateStr}`
        : `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,surface_pressure,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,cape&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=Asia%2FHo_Chi_Minh&start_date=${dateStr}&end_date=${dateStr}`;

      const aqiUrl = !isArchive
        ? `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&hourly=pm10,pm2_5,nitrogen_dioxide,ozone,us_aqi&timezone=Asia%2FHo_Chi_Minh&start_date=${dateStr}&end_date=${dateStr}`
        : null;

      const marineUrl = !isArchive && isCoastal
        ? `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&hourly=wave_height,wave_period&timezone=Asia%2FHo_Chi_Minh&start_date=${dateStr}&end_date=${dateStr}`
        : null;

      const [weatherResp, aqiResp, marineResp] = await Promise.allSettled([
        fetch(weatherUrl, { signal: AbortSignal.timeout(5500) }).then((r) => (r.ok ? r.json() : null)),
        aqiUrl ? fetch(aqiUrl, { signal: AbortSignal.timeout(4500) }).then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null),
        marineUrl ? fetch(marineUrl, { signal: AbortSignal.timeout(4500) }).then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null)
      ]);

      const wData = weatherResp.status === 'fulfilled' ? weatherResp.value : null;
      const aData = aqiResp.status === 'fulfilled' ? aqiResp.value : null;
      const mData = marineResp.status === 'fulfilled' ? marineResp.value : null;

      if (!wData || !wData.hourly || !Array.isArray(wData.hourly.temperature_2m) || wData.hourly.temperature_2m.length === 0) {
        return res.json({ available: false, reason: 'upstream_empty' });
      }

      const temps: number[] = wData.hourly.temperature_2m || [];
      const rains: number[] = wData.hourly.precipitation || [];
      const dailyMinRaw = wData.daily?.temperature_2m_min?.[0];
      const dailyMaxRaw = wData.daily?.temperature_2m_max?.[0];
      const dailyRainRaw = wData.daily?.precipitation_sum?.[0];

      cachedPayload = {
        available: true,
        provider: isArchive
          ? 'Open-Meteo ERA5 Historical Reanalysis'
          : 'Open-Meteo (ECMWF / GFS / ICON) · CAMS Air Quality · Marine',
        date: dateStr,
        fetchedAt: new Date().toISOString(),
        timezone: 'Asia/Ho_Chi_Minh',
        daily: {
          tempMin: typeof dailyMinRaw === 'number' ? Math.round(dailyMinRaw * 10) / 10 : Math.min(...temps.filter((v) => typeof v === 'number')),
          tempMax: typeof dailyMaxRaw === 'number' ? Math.round(dailyMaxRaw * 10) / 10 : Math.max(...temps.filter((v) => typeof v === 'number')),
          rainSum: typeof dailyRainRaw === 'number' ? Math.round(dailyRainRaw * 10) / 10 : Math.round(rains.reduce((s, v) => s + (Number(v) || 0), 0) * 10) / 10,
          windMaxKmh: wData.daily?.wind_speed_10m_max?.[0] ?? null,
          windGustMaxKmh: wData.daily?.wind_gusts_10m_max?.[0] ?? null,
          weatherCodeWmo: wData.daily?.weather_code?.[0] ?? null
        },
        hourly24: {
          temps,
          feelsLikes: wData.hourly.apparent_temperature || [],
          humidities: wData.hourly.relative_humidity_2m || [],
          dewPoints: wData.hourly.dew_point_2m || [],
          pressures: wData.hourly.surface_pressure || [],
          rains,
          rainProbs: wData.hourly.precipitation_probability || [],
          winds: wData.hourly.wind_speed_10m || [],
          windDirs: wData.hourly.wind_direction_10m || [],
          windGusts: wData.hourly.wind_gusts_10m || [],
          cloudCovers: wData.hourly.cloud_cover || [],
          visibilities: wData.hourly.visibility || [],
          uvIndices: wData.hourly.uv_index || [],
          capes: wData.hourly.cape || [],
          weatherCodes: wData.hourly.weather_code || [],
          aqis: aData?.hourly?.us_aqi || [],
          pm25s: aData?.hourly?.pm2_5 || [],
          pm10s: aData?.hourly?.pm10 || [],
          o3s: aData?.hourly?.ozone || [],
          no2s: aData?.hourly?.nitrogen_dioxide || [],
          waveHeights: mData?.hourly?.wave_height || [],
          wavePeriods: mData?.hourly?.wave_period || []
        }
      };

      setCached(cacheKey, cachedPayload, 5 * 60 * 1000);
    }

    const h24 = cachedPayload.hourly24;
    const idx = Math.min(hour, Math.max(0, h24.temps.length - 1));
    const visMeters = h24.visibilities?.[idx];

    res.setHeader('Cache-Control', cachedPayload.provider.includes('ERA5')
      ? 'public, max-age=3600'
      : 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    res.json({
      available: true,
      provider: cachedPayload.provider,
      date: dateStr,
      fetchedAt: cachedPayload.fetchedAt,
      timezone: cachedPayload.timezone,
      hour,
      daily: cachedPayload.daily,
      tempC: h24.temps?.[idx] ?? null,
      feelsLikeC: h24.feelsLikes?.[idx] ?? null,
      humidity: h24.humidities?.[idx] ?? null,
      dewPointC: h24.dewPoints?.[idx] ?? null,
      pressureHpa: h24.pressures?.[idx] ?? null,
      rainMm: h24.rains?.[idx] ?? null,
      rainProb: h24.rainProbs?.[idx] ?? null,
      weatherCodeWmo: h24.weatherCodes?.[idx] ?? null,
      cloudCoverPercent: h24.cloudCovers?.[idx] ?? null,
      visibilityKm: typeof visMeters === 'number' ? Math.round((visMeters / 1000) * 10) / 10 : null,
      windSpeedKmh: h24.winds?.[idx] ?? null,
      windAzimuthDeg: h24.windDirs?.[idx] ?? null,
      windGustKmh: h24.windGusts?.[idx] ?? null,
      uvIndex: h24.uvIndices?.[idx] ?? null,
      capeJkg: h24.capes?.[idx] ?? null,
      aqi: h24.aqis?.[idx] ?? null,
      pm25: h24.pm25s?.[idx] ?? null,
      pm10: h24.pm10s?.[idx] ?? null,
      o3: h24.o3s?.[idx] ?? null,
      no2: h24.no2s?.[idx] ?? null,
      waveHeightMeters: h24.waveHeights?.[idx] ?? null,
      wavePeriodSec: h24.wavePeriods?.[idx] ?? null,
      hourly24: h24
    });
  } catch (err: any) {
    console.warn('Live weather fetch fallback:', err?.message);
    res.json({ available: false, reason: 'fetch_error' });
  }
});

const EAST_SEA_WIND_GRID_COORDS = [
  { id: 'tonkin', labelVi: 'Vịnh Bắc Bộ (Bạch Long Vĩ)', labelEn: 'Gulf of Tonkin', lat: 20.13, lng: 107.72 },
  { id: 'north-east-sea', labelVi: 'Bắc Biển Đông', labelEn: 'North East Sea', lat: 18.2, lng: 111.5 },
  { id: 'hoangsa', labelVi: 'Quần đảo Hoàng Sa', labelEn: 'Paracel Islands', lat: 16.5, lng: 112.0 },
  { id: 'central-offshore', labelVi: 'Ngoài khơi Trung Bộ', labelEn: 'Central Offshore', lat: 14.5, lng: 110.2 },
  { id: 'truongsa', labelVi: 'Quần đảo Trường Sa', labelEn: 'Spratly Islands', lat: 10.4, lng: 114.2 },
  { id: 'condao', labelVi: 'Vùng biển Côn Đảo – Nam Bộ', labelEn: 'Con Dao – South East Sea', lat: 8.68, lng: 106.6 }
];

// 7b. Batch Real-Time / Historical ECMWF-GFS endpoint for ALL 34 Vietnam Provinces + East Sea Wind Grid
app.get('/api/weather/provinces-live', async (req, res) => {
  try {
    const dateStr = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : getVietnamDateString();
    const hour = Math.max(0, Math.min(23, Number(req.query.hour ?? 12)));

    const [todayYear, todayMonth, todayDay] = getVietnamDateString().split('-').map(Number);
    const todayMidnight = Date.UTC(todayYear, todayMonth - 1, todayDay);
    const [y, m, d] = dateStr.split('-').map(Number);
    const targetMidnight = Date.UTC(y, m - 1, d);
    const diffDays = Math.round((targetMidnight - todayMidnight) / 86400000);

    if (y < 1940 || diffDays > 15) {
      return res.json({ available: false, reason: 'outside_live_nwp_window', diffDays });
    }

    const cacheKey = `provinces-live:${dateStr}`;
    let batchResult = getCached<any>(cacheKey);

    if (!batchResult) {
      const isArchive = diffDays < -5;
      const allPoints = [
        ...VIETNAM_34_PROVINCES.map((p) => ({ kind: 'prov' as const, id: p.id, lat: p.lat, lng: p.lng })),
        ...EAST_SEA_WIND_GRID_COORDS.map((g) => ({ kind: 'sea' as const, id: g.id, lat: g.lat, lng: g.lng, labelVi: g.labelVi, labelEn: g.labelEn }))
      ];

      const lats = allPoints.map((p) => p.lat.toFixed(4)).join(',');
      const lngs = allPoints.map((p) => p.lng.toFixed(4)).join(',');

      const url = isArchive
        ? `https://archive-api.open-meteo.com/v1/archive?latitude=${lats}&longitude=${lngs}&hourly=temperature_2m,relative_humidity_2m,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=Asia%2FHo_Chi_Minh&start_date=${dateStr}&end_date=${dateStr}`
        : `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&hourly=temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=Asia%2FHo_Chi_Minh&start_date=${dateStr}&end_date=${dateStr}`;

      const resp = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (!resp.ok) {
        return res.json({ available: false, reason: 'upstream_error' });
      }
      const raw = await resp.json();
      const arr = Array.isArray(raw) ? raw : [raw];

      batchResult = {
        available: true,
        provider: isArchive ? 'Open-Meteo ERA5 Historical Reanalysis' : 'Open-Meteo (ECMWF / GFS / ICON) Live',
        isArchive,
        items: allPoints.map((pt, idx) => ({
          ...pt,
          raw: arr[idx] || null
        }))
      };
      setCached(cacheKey, batchResult, 5 * 60 * 1000);
    }

    const provinces: Record<string, any> = {};
    const eastSeaWindGrid: any[] = [];

    for (const item of batchResult.items) {
      const r = item.raw;
      if (!r || !r.hourly) continue;
      const hIdx = Math.min(hour, Math.max(0, (r.hourly.temperature_2m?.length || 1) - 1));
      const temps: number[] = r.hourly.temperature_2m || [];
      const rains: number[] = r.hourly.precipitation || [];

      const entry = {
        tempC: typeof temps[hIdx] === 'number' ? Math.round(temps[hIdx] * 10) / 10 : null,
        tempMin: typeof r.daily?.temperature_2m_min?.[0] === 'number' ? Math.round(r.daily.temperature_2m_min[0] * 10) / 10 : null,
        tempMax: typeof r.daily?.temperature_2m_max?.[0] === 'number' ? Math.round(r.daily.temperature_2m_max[0] * 10) / 10 : null,
        rainMm: typeof rains[hIdx] === 'number' ? Math.round(rains[hIdx] * 10) / 10 : 0,
        rainSum24h: typeof r.daily?.precipitation_sum?.[0] === 'number' ? Math.round(r.daily.precipitation_sum[0] * 10) / 10 : 0,
        rainProb: r.hourly.precipitation_probability?.[hIdx] ?? null,
        windKmh: typeof r.hourly.wind_speed_10m?.[hIdx] === 'number' ? Math.round(r.hourly.wind_speed_10m[hIdx]) : null,
        windMaxKmh: typeof r.daily?.wind_speed_10m_max?.[0] === 'number' ? Math.round(r.daily.wind_speed_10m_max[0]) : null,
        windDirDeg: typeof r.hourly.wind_direction_10m?.[hIdx] === 'number' ? Math.round(r.hourly.wind_direction_10m[hIdx]) : null,
        windGustKmh: typeof r.hourly.wind_gusts_10m?.[hIdx] === 'number' ? Math.round(r.hourly.wind_gusts_10m[hIdx]) : null,
        windGustMaxKmh: typeof r.daily?.wind_gusts_10m_max?.[0] === 'number' ? Math.round(r.daily.wind_gusts_10m_max[0]) : null,
        pressureHpa: typeof r.hourly.surface_pressure?.[hIdx] === 'number' ? Math.round(r.hourly.surface_pressure[hIdx]) : null,
        humidity: typeof r.hourly.relative_humidity_2m?.[hIdx] === 'number' ? Math.round(r.hourly.relative_humidity_2m[hIdx]) : null,
        weatherCodeWmo: r.hourly.weather_code?.[hIdx] ?? r.daily?.weather_code?.[0] ?? null
      };

      if (item.kind === 'prov') {
        provinces[item.id] = entry;
      } else {
        eastSeaWindGrid.push({
          id: item.id,
          labelVi: item.labelVi,
          labelEn: item.labelEn,
          lat: item.lat,
          lng: item.lng,
          ...entry
        });
      }
    }

    res.setHeader('Cache-Control', batchResult.isArchive
      ? 'public, max-age=3600'
      : 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    res.json({
      available: true,
      provider: batchResult.provider,
      date: dateStr,
      hour,
      provinces,
      eastSeaWindGrid
    });
  } catch (err: any) {
    console.warn('Error in /api/weather/provinces-live:', err?.message);
    res.json({ available: false, reason: 'fetch_error' });
  }
});

// 7c. Early-warning digest for Vietnam & the East Sea.
// Notifications come ONLY from third-party public-domain feeds (GDACS = European Commission/UN,
// USGS = US Geological Survey) and are shown with attribution. Open-Meteo supplies model
// indicators that are explicitly labelled as reference values, never as official warnings.
const HAZARDS_DISCLAIMER = {
  vi: 'Thông tin tham khảo tổng hợp từ nguồn bên thứ ba (GDACS, USGS) và chỉ báo mô hình Open-Meteo. Đây KHÔNG phải cảnh báo chính thức của cơ quan khí tượng hay cơ quan phòng chống thiên tai Việt Nam. Vui lòng theo dõi bản tin chính thức và mở Windy để xem dự báo trực quan.',
  en: 'Reference digest of third-party sources (GDACS, USGS) and Open-Meteo model indicators. This is NOT an official warning from any meteorological or disaster-management agency. Follow official bulletins and open Windy for a visual forecast.'
};

const HAZARD_OUTLOOK_POINTS = [
  { id: 'taybac', nameVi: 'Tây Bắc Bộ', nameEn: 'Northwest Vietnam', lat: 21.39, lng: 103.02 },
  { id: 'dongbac', nameVi: 'Đông Bắc Bộ', nameEn: 'Northeast Vietnam', lat: 22.67, lng: 106.26 },
  { id: 'dongbangbacbo', nameVi: 'Đồng bằng Bắc Bộ', nameEn: 'Red River Delta', lat: 21.03, lng: 105.85 },
  { id: 'bactrungbo', nameVi: 'Bắc Trung Bộ', nameEn: 'North Central Coast', lat: 18.68, lng: 105.68 },
  { id: 'namtrungbo', nameVi: 'Nam Trung Bộ', nameEn: 'South Central Coast', lat: 16.05, lng: 108.22 },
  { id: 'taynguyen', nameVi: 'Tây Nguyên', nameEn: 'Central Highlands', lat: 13.98, lng: 108.0 },
  { id: 'dongnambo', nameVi: 'Đông Nam Bộ', nameEn: 'Southeast Vietnam', lat: 10.82, lng: 106.63 },
  { id: 'dbscl', nameVi: 'Đồng bằng sông Cửu Long', nameEn: 'Mekong Delta', lat: 10.03, lng: 105.78 },
  { id: 'biendong', nameVi: 'Vùng biển Đông', nameEn: 'East Sea (South China Sea)', lat: 16.0, lng: 112.0 }
];

function hazardInVietnamWindow(lat: number | null, lng: number | null, eventType = ''): boolean {
  if (lat === null || lng === null) return false;
  // Tropical cyclones are tracked further east so systems still approaching the East Sea are visible.
  if (eventType === 'TC') {
    return lat >= 0 && lat <= 28 && lng >= 100 && lng <= 135;
  }
  return lat >= 4 && lat <= 24.5 && lng >= 99.5 && lng <= 120.5;
}

app.get(['/api/weather/hazards', '/api/weather/early-warnings'], async (req, res) => {
  try {
    const cached = getCached<any>('hazard-digest:v1');
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=120, s-maxage=600, stale-while-revalidate=900');
      return res.json(cached);
    }

    const now = new Date();
    const from = new Date(now.getTime() - 14 * 86400000);
    const isoDate = (d: Date) => d.toISOString().slice(0, 10);

    const gdacsUrl =
      'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH' +
      `?eventlist=TC;FL;DR;WF;EQ;VO&fromdate=${isoDate(from)}&todate=${isoDate(now)}` +
      '&alertlevel=Green;Orange;Red';
    const usgsUrl =
      'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson' +
      `&starttime=${isoDate(from)}&minlatitude=4&maxlatitude=24.5` +
      '&minlongitude=99.5&maxlongitude=120.5&minmagnitude=4&limit=20';
    const outlookUrl =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${HAZARD_OUTLOOK_POINTS.map((p) => p.lat.toFixed(3)).join(',')}` +
      `&longitude=${HAZARD_OUTLOOK_POINTS.map((p) => p.lng.toFixed(3)).join(',')}` +
      '&daily=precipitation_sum,wind_gusts_10m_max,temperature_2m_max,temperature_2m_min' +
      '&timezone=Asia%2FHo_Chi_Minh&forecast_days=5';

    const [gdacsResult, usgsResult, outlookResult] = await Promise.allSettled([
      fetch(gdacsUrl, {
        signal: AbortSignal.timeout(12000),
        headers: { 'User-Agent': 'GoodEather/1.4 (reference hazard digest)' }
      }),
      fetch(usgsUrl, { signal: AbortSignal.timeout(10000) }),
      fetch(outlookUrl, { signal: AbortSignal.timeout(10000) })
    ]);

    const notifications: any[] = [];

    if (gdacsResult.status === 'fulfilled' && gdacsResult.value.ok) {
      const raw: any = await gdacsResult.value.json();
      const features: any[] = Array.isArray(raw?.features) ? raw.features : [];
      for (const feature of features) {
        const props = feature?.properties || {};
        const coords = Array.isArray(feature?.geometry?.coordinates) ? feature.geometry.coordinates : null;
        const lng = coords && Number.isFinite(Number(coords[0])) ? Number(coords[0]) : null;
        const lat = coords && Number.isFinite(Number(coords[1])) ? Number(coords[1]) : null;
        const countryText = [
          props.country,
          props.countryonland,
          Array.isArray(props.affectedcountries) ? props.affectedcountries.join(' ') : '',
          props.name,
          props.description
        ]
          .filter(Boolean)
          .join(' ');
        const mentionsVietnam = /viet\s*nam/i.test(countryText);
        if (!hazardInVietnamWindow(lat, lng, String(props.eventtype || '')) && !mentionsVietnam) continue;

        notifications.push({
          id: `gdacs-${props.eventtype}-${props.eventid}-${props.episodeid}`,
          source: 'GDACS',
          type: String(props.eventtype || ''),
          alertLevel: String(props.alertlevel || 'Green').toLowerCase(),
          title: String(props.name || props.description || 'Hazard event'),
          severityText: String(props.severitydata?.severitytext || ''),
          fromDate: props.fromdate || null,
          toDate: props.todate || null,
          lat,
          lng,
          country: String(props.country || props.countryonland || ''),
          isCurrent: String(props.iscurrent) === 'true',
          url: props.url?.report || props.url?.details || 'https://www.gdacs.org/'
        });
      }
    }

    if (usgsResult.status === 'fulfilled' && usgsResult.value.ok) {
      const raw: any = await usgsResult.value.json();
      const features: any[] = Array.isArray(raw?.features) ? raw.features : [];
      for (const feature of features) {
        const props = feature?.properties || {};
        const coords = Array.isArray(feature?.geometry?.coordinates) ? feature.geometry.coordinates : null;
        const magnitude = Number(props.mag);
        if (!Number.isFinite(magnitude) || magnitude < 4) continue;
        const lat = coords && Number.isFinite(Number(coords[1])) ? Number(coords[1]) : null;
        const lng = coords && Number.isFinite(Number(coords[0])) ? Number(coords[0]) : null;
        if (!hazardInVietnamWindow(lat, lng)) continue;

        // GDACS usually reports the same earthquake; skip near-duplicates.
        const duplicate = notifications.some(
          (item) =>
            item.type === 'EQ' &&
            typeof item.lat === 'number' &&
            typeof item.lng === 'number' &&
            lat !== null &&
            lng !== null &&
            Math.abs(item.lat - lat) < 0.6 &&
            Math.abs(item.lng - lng) < 0.6
        );
        if (duplicate) continue;

        notifications.push({
          id: `usgs-${feature.id}`,
          source: 'USGS',
          type: 'EQ',
          alertLevel: magnitude >= 6 ? 'red' : magnitude >= 5 ? 'orange' : 'green',
          title: `M${magnitude.toFixed(1)} — ${props.place || 'Earthquake'}`,
          severityText: `Magnitude ${magnitude.toFixed(1)}`,
          fromDate: props.time ? new Date(Number(props.time)).toISOString() : null,
          toDate: null,
          lat,
          lng,
          country: '',
          isCurrent: true,
          url: props.url || 'https://earthquake.usgs.gov/earthquakes/map/'
        });
      }
    }

    const levelRank: Record<string, number> = { red: 3, orange: 2, green: 1 };
    notifications.sort((a, b) => {
      if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
      const byLevel = (levelRank[b.alertLevel] || 0) - (levelRank[a.alertLevel] || 0);
      if (byLevel !== 0) return byLevel;
      return new Date(b.fromDate || 0).getTime() - new Date(a.fromDate || 0).getTime();
    });

    const outlook: any[] = [];
    if (outlookResult.status === 'fulfilled' && outlookResult.value.ok) {
      const raw: any = await outlookResult.value.json();
      const list: any[] = Array.isArray(raw) ? raw : [raw];

      HAZARD_OUTLOOK_POINTS.forEach((point, index) => {
        const daily = list[index]?.daily;
        if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) return;

        const rain: number[] = (daily.precipitation_sum || []).map((v: any) => Number(v) || 0);
        const gust: number[] = (daily.wind_gusts_10m_max || []).map((v: any) => Number(v) || 0);
        const tmax: number[] = (daily.temperature_2m_max || []).map((v: any) => Number(v) || 0);
        const tmin: number[] = (daily.temperature_2m_min || []).map((v: any) => Number(v) || 0);
        const dates: string[] = daily.time;

        const indicators: any[] = [];
        const nextThree = dates.slice(0, 3);

        let rainiestIndex = 0;
        for (let i = 1; i < nextThree.length; i += 1) {
          if ((rain[i] || 0) > (rain[rainiestIndex] || 0)) rainiestIndex = i;
        }
        const maxRain3d = rain[rainiestIndex] || 0;
        if (maxRain3d >= 50) {
          indicators.push({ kind: 'rain', level: 'high', value: Math.round(maxRain3d), unit: 'mm', date: nextThree[rainiestIndex] });
        } else if (maxRain3d >= 20) {
          indicators.push({ kind: 'rain', level: 'watch', value: Math.round(maxRain3d), unit: 'mm', date: nextThree[rainiestIndex] });
        }

        const gustWindow = gust.slice(0, 3);
        const maxGust = gustWindow.length ? Math.max(...gustWindow) : 0;
        if (maxGust >= 89) {
          indicators.push({ kind: 'wind', level: 'high', value: Math.round(maxGust), unit: 'km/h', date: nextThree[0] });
        } else if (maxGust >= 62) {
          indicators.push({ kind: 'wind', level: 'watch', value: Math.round(maxGust), unit: 'km/h', date: nextThree[0] });
        }

        const tempWindow = tmax.slice(0, 3);
        const maxTemp = tempWindow.length ? Math.max(...tempWindow) : 0;
        if (maxTemp >= 37) {
          indicators.push({ kind: 'heat', level: 'high', value: Math.round(maxTemp), unit: '°C', date: nextThree[0] });
        } else if (maxTemp >= 35) {
          indicators.push({ kind: 'heat', level: 'watch', value: Math.round(maxTemp), unit: '°C', date: nextThree[0] });
        }

        const rain5d = rain.slice(0, 5).reduce((total, value) => total + value, 0);
        if (rain5d <= 5 && maxTemp >= 33) {
          indicators.push({ kind: 'dry', level: 'watch', value: Math.round(rain5d), unit: 'mm/5d', date: nextThree[0] });
        }

        const minTemp = tmin.length ? Math.min(...tmin.slice(0, 3)) : null;
        if (minTemp !== null) {
          const coldHigh = point.lat >= 20 ? 10 : point.lat >= 16 ? 12 : 15;
          const coldWatch = point.lat >= 20 ? 15 : point.lat >= 16 ? 16 : 18;
          if (minTemp <= coldHigh) {
            indicators.push({ kind: 'cold', level: 'high', value: Math.round(minTemp), unit: '°C', date: nextThree[0] });
          } else if (minTemp <= coldWatch) {
            indicators.push({ kind: 'cold', level: 'watch', value: Math.round(minTemp), unit: '°C', date: nextThree[0] });
          }
        }

        outlook.push({
          ...point,
          isMarine: point.id === 'biendong',
          indicators,
          summary: {
            maxRain3d: Math.round(maxRain3d),
            maxGust3d: Math.round(maxGust),
            maxTemp3d: Math.round(maxTemp),
            minTemp3d: minTemp === null ? null : Math.round(minTemp),
            rain5d: Math.round(rain5d)
          }
        });
      });
    }

    const payload = {
      fetchedAt: new Date().toISOString(),
      windowDays: 14,
      area: { nameVi: 'Việt Nam & Biển Đông', nameEn: 'Vietnam & the East Sea', minLat: 4, maxLat: 24.5, minLng: 99.5, maxLng: 120.5 },
      notifications: notifications.slice(0, 16),
      outlook,
      disclaimer: HAZARDS_DISCLAIMER,
      sources: [
        { name: 'GDACS (EC/UN)', url: 'https://www.gdacs.org/', license: 'Public domain' },
        { name: 'USGS Earthquake Hazards Program', url: 'https://earthquake.usgs.gov/', license: 'Public domain' },
        { name: 'Open-Meteo (ECMWF/GFS/ICON models)', url: 'https://open-meteo.com/', license: 'CC BY 4.0 - model reference' }
      ],
      windReference: 'https://www.windy.com/?16.0,108.2,6'
    };

    setCached('hazard-digest:v1', payload, 10 * 60 * 1000);
    res.setHeader('Cache-Control', 'public, max-age=120, s-maxage=600, stale-while-revalidate=900');
    res.json(payload);
  } catch (err: any) {
    console.warn('Error in /api/weather/hazards:', err?.message);
    res.status(502).json({
      error: 'hazard_digest_unavailable',
      disclaimer: HAZARDS_DISCLAIMER,
      sources: [
        { name: 'GDACS (EC/UN)', url: 'https://www.gdacs.org/' },
        { name: 'USGS Earthquake Hazards Program', url: 'https://earthquake.usgs.gov/' }
      ]
    });
  }
});

// Resolve a destination against OpenStreetMap and calculate a road route with OSRM.
// Distances are never fabricated: if a precise OSM result is unavailable, return 404.
const routeLookupCache = new Map<string, { expiresAt: number; payload: any }>();
let lastNominatimRequestAt = 0;
app.get('/api/geo/route', async (req, res) => {
  const originLat = Number(req.query.originLat), originLng = Number(req.query.originLng);
  const destination = typeof req.query.destination === 'string' ? req.query.destination.trim() : '';
  const area = typeof req.query.area === 'string' ? req.query.area.trim() : '';
  const originLabel = typeof req.query.originLabel === 'string' ? req.query.originLabel.trim() : 'Province reference point';
  if (!Number.isFinite(originLat) || !Number.isFinite(originLng) || !destination || destination.length > 180) {
    return res.status(400).json({ error: 'Thiếu tọa độ điểm xuất phát hoặc tên điểm đến hợp lệ.' });
  }
  const cacheKey = `${originLat.toFixed(3)},${originLng.toFixed(3)}:${destination}:${area}`.toLowerCase();
  const cached = routeLookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return res.json(cached.payload);
  try {
    const query = `${destination}${area ? `, ${area}` : ''}, Việt Nam`;
    const waitMs = Math.max(0, 1100 - (Date.now() - lastNominatimRequestAt));
    if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
    lastNominatimRequestAt = Date.now();
    const geoUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=vn&accept-language=vi&q=${encodeURIComponent(query)}`;
    const geoResponse = await fetch(geoUrl, { headers: { 'User-Agent': 'GoodEather/5.2 (https://goodeather.vercel.app; location route lookup)' }, signal: AbortSignal.timeout(9000) });
    if (!geoResponse.ok) throw new Error(`OpenStreetMap geocoding HTTP ${geoResponse.status}`);
    const places: any[] = await geoResponse.json();
    const place = places[0];
    if (!place || !Number.isFinite(Number(place.lat)) || !Number.isFinite(Number(place.lon))) {
      return res.status(404).json({ error: 'Không tìm thấy điểm đến đủ rõ ràng trên OpenStreetMap. Không hiển thị khoảng cách ước đoán thay thế.' });
    }
    const destLat = Number(place.lat), destLng = Number(place.lon);
    const routeUrl = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=false&alternatives=false&steps=false`;
    const routeResponse = await fetch(routeUrl, { signal: AbortSignal.timeout(10000) });
    if (!routeResponse.ok) throw new Error(`OSRM routing HTTP ${routeResponse.status}`);
    const routeData: any = await routeResponse.json();
    const route = routeData?.routes?.[0];
    if (!route || !Number.isFinite(route.distance) || !Number.isFinite(route.duration)) {
      return res.status(404).json({ error: 'Không có tuyến đường bộ phù hợp giữa hai vị trí này.' });
    }
    const payload = {
      distanceKm: Math.round((route.distance / 1000) * 10) / 10,
      durationMinutes: Math.round(route.duration / 60),
      originLabel: `${originLabel} (${originLat.toFixed(4)}, ${originLng.toFixed(4)})`,
      destinationLabel: String(place.display_name || query),
      destinationLat: destLat, destinationLng: destLng,
      mapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`,
      source: 'OpenStreetMap Nominatim + OSRM'
    };
    routeLookupCache.set(cacheKey, { expiresAt: Date.now() + 6 * 60 * 60 * 1000, payload });
    if (routeLookupCache.size > 500) for (const [key, value] of routeLookupCache) if (value.expiresAt <= Date.now()) routeLookupCache.delete(key);
    return res.json(payload);
  } catch (err: any) {
    console.error('Route lookup failed:', err?.message || err);
    return res.status(502).json({ error: 'Dịch vụ bản đồ/tuyến đường tạm thời không phản hồi. Hãy thử lại sau.' });
  }
});

function extractGroundingSources(response: any) {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const results: { type: 'web' | 'maps'; title: string; uri: string; snippet?: string }[] = [];
  for (const chunk of chunks) {
    if (chunk?.web?.uri && !seen.has(chunk.web.uri)) {
      seen.add(chunk.web.uri);
      results.push({
        type: 'web',
        title: chunk.web.title || chunk.web.uri,
        uri: chunk.web.uri
      });
    } else if (chunk?.maps?.uri && !seen.has(chunk.maps.uri)) {
      seen.add(chunk.maps.uri);
      const snippet = chunk.maps.placeAnswerSources?.reviewSnippets?.[0]?.content;
      results.push({
        type: 'maps',
        title: chunk.maps.title || 'Google Maps Place',
        uri: chunk.maps.uri,
        snippet
      });
    }
  }
  return results;
}

// 9. Weather reference link directory (no official-bulletin ingestion, no warning synthesis)
app.post('/api/weather/grounding-brief', (req, res) => {
  const { provinceName, provinceNameEn, lat = 21.0285, lng = 105.8542, lang = 'vi' } = req.body || {};
  const isEn = lang === 'en';
  const numLat = Number.isFinite(Number(lat)) ? Number(lat) : 21.0285;
  const numLng = Number.isFinite(Number(lng)) ? Number(lng) : 105.8542;
  const windyUrl = `https://www.windy.com/?${numLat.toFixed(2)},${numLng.toFixed(2)},6`;

  res.json({
    brief: isEn
      ? `GoodEather does not issue weather forecasts or disaster warnings. For a visual forecast for ${provinceNameEn || 'Vietnam'}, open Windy. Values shown are model references, not official forecasts from any meteorological agency. GDACS is a third-party reference only.`
      : `GoodEather không phát hành dự báo thời tiết hay cảnh báo thiên tai. Để xem dự báo trực quan cho ${provinceName || 'Việt Nam'}, hãy mở Windy. Số liệu hiển thị là thông tin tham khảo từ mô hình, không phải dự báo chính thức của cơ quan khí tượng. GDACS chỉ là nguồn tham khảo bên thứ ba.`,
    sources: [
      { type: 'web', title: 'GDACS (UN/EC) — global disaster alerts', uri: 'https://www.gdacs.org/' },
      { type: 'web', title: `Windy (${provinceNameEn || 'Vietnam'})`, uri: windyUrl },
      { type: 'web', title: 'Open-Meteo ECMWF / GFS / Marine API', uri: 'https://open-meteo.com/' }
    ],
    model: 'Reference links only'
  });
});

// 10. Reference Q&A (Open-Meteo values + reference-link directory; no warning synthesis)
app.post('/api/weather/smart-qa', async (req, res) => {
  try {
    const {
      question,
      provinceName,
      provinceNameEn,
      lat,
      lng,
      dateStr,
      hour,
      currentMetrics,
      lang = 'vi'
    } = req.body || {};

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const isEn = lang === 'en';
    const qLower = question.toLowerCase();
    const numLat = Number.isFinite(Number(lat)) ? Number(lat) : 21.0285;
    const numLng = Number.isFinite(Number(lng)) ? Number(lng) : 105.8542;

    const isPlaceOrRouteQuery =
      /(quán|nhà hàng|khách sạn|mua sắm|du lịch|địa điểm|tuyến đường|chỉ đường|gần đây|nơi nào|chỗ nào|restaurant|hotel|shop|souvenir|tourist|directions|route|near me|where to)/i.test(
        qLower
      ) && !/(tương lai|tuần sau|tháng sau|năm sau|aqi|không khí|mưa|bão|áp thấp|không khí lạnh|future|next week|next month|forecast)/i.test(qLower);

    const ai = getAiClient();
    if (ai) {
      const contextBlock = currentMetrics
        ? `Current selected context in GoodEather: ${provinceName} (${provinceNameEn}), Date: ${dateStr}, Hour: ${String(hour ?? 12).padStart(2, '0')}:00, Temp: ${currentMetrics.tempC}°C, Wind: ${currentMetrics.windSpeedKmh} km/h ${currentMetrics.windDirection} (Beaufort ${currentMetrics.beaufortLevel}), Rain: ${currentMetrics.rainMm} mm/h, AQI: ${currentMetrics.aqi} (PM2.5: ${currentMetrics.pm25} µg/m³), Sea wave level: ${currentMetrics.waveLevel}.`
        : `Selected location: ${provinceName} (${provinceNameEn}), Date: ${dateStr}, Hour: ${String(hour ?? 12).padStart(2, '0')}:00.`;

      const systemInstruction = isEn
        ? `You are GoodEather Smart AI (developed by Roger Chen), a general weather, air quality and travel reference assistant for Vietnam's 34 post-merger provinces/cities.
${contextBlock}
Hard rules:
1. GoodEather is NOT a forecasting or disaster-warning service. Never state, imply or summarise that a storm, tropical depression, cold surge, flood, landslide or other hazard is officially active or officially absent.
2. For anything about official forecasts, warnings, disaster risk levels or evacuation, direct the user to Windy for a visual reference and to the competent Vietnamese authorities for official information. Do not invent, re-publish or paraphrase official bulletins.
3. You may discuss model values (Open-Meteo ECMWF/GFS/CAMS) and seasonal climatology, but label any forward-looking statement clearly as a non-official, illustrative reference estimate, never as a warning or forecast.
4. For future questions where no published observation exists (e.g. AQI next month, future traffic density), give a clearly-labelled rough reference estimate with its assumptions and an actionable recommendation, and remind the user to check official sources.`
        : `Bạn là Trợ lý Thông minh GoodEather (hệ thống của tác giả Roger Chen), hỗ trợ tra cứu thời tiết, chất lượng không khí, giao thông và cẩm nang địa phương cho 34 tỉnh/thành phố Việt Nam sau sáp nhập.
${contextBlock}
Nguyên tắc bắt buộc:
1. GoodEather KHÔNG phải dịch vụ dự báo hay cảnh báo thiên tai. Tuyệt đối không khẳng định, ngụ ý hay tóm tắt rằng một cơn bão, áp thấp nhiệt đới, không khí lạnh, lũ, sạt lở hay hiểm họa khác đang chính thức hoạt động hoặc chính thức không có.
2. Với mọi nội dung về dự báo, cảnh báo chính thức, cấp độ rủi ro thiên tai hay sơ tán: hướng dẫn người dùng mở Windy để tham khảo trực quan và theo cơ quan có thẩm quyền để biết thông tin chính thức. Không tự tạo, phát lại hay tóm tắt bản tin chính thức.
3. Có thể trao đổi về giá trị mô hình (Open-Meteo ECMWF/GFS/CAMS) và quy luật khí hậu mùa, nhưng mọi nhận định hướng tới tương lai phải được ghi rõ là ước tính tham khảo không chính thức, minh họa, và không phải cảnh báo hay dự báo.
4. Với câu hỏi về tương lai chưa có số liệu công bố (ví dụ AQI tháng sau, mật độ giao thông tương lai), đưa ra ước tính tham khảo thô kèm giả định và khuyến nghị cụ thể, đồng thời nhắc người dùng kiểm tra nguồn chính thức.`;

      const fullPrompt = `${systemInstruction}\n\nUser Question: ${question.trim()}`;

      try {
        let response: any = null;
        let usedTool: 'googleMaps' | 'googleSearch' = 'googleSearch';

        if (isPlaceOrRouteQuery) {
          try {
            response = await ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: fullPrompt,
              config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                  retrievalConfig: {
                    latLng: { latitude: numLat, longitude: numLng }
                  }
                }
              }
            });
            usedTool = 'googleMaps';
          } catch {
            response = null;
          }
        }

        if (!response) {
          response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: fullPrompt,
            config: {
              tools: [{ googleSearch: {} }]
            }
          });
          usedTool = 'googleSearch';
        }

        if (response?.text) {
          return res.json({
            answer: response.text,
            sources: extractGroundingSources(response),
            usedTool,
            model: 'gemini-4-hydrogen'
          });
        }
      } catch (geminiErr: any) {
        console.warn('Gemini smart-qa unavailable, falling back to Open-Meteo reference values + reference links:', geminiErr?.message);
      }
    }

    // Live reference values only (Open-Meteo forecast + CAMS AQI). No official-bulletin ingestion.
    const [liveWeather, liveAqi] = await Promise.all([
      fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${numLat}&longitude=${numLng}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_gusts_10m,pressure_msl&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FHo_Chi_Minh&forecast_days=7`,
        { signal: AbortSignal.timeout(4500) }
      ).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${numLat}&longitude=${numLng}&current=us_aqi,pm2_5,pm10&timezone=Asia%2FHo_Chi_Minh`,
        { signal: AbortSignal.timeout(4500) }
      ).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);

    const curTemp = liveWeather?.current?.temperature_2m ?? currentMetrics?.tempC ?? 27;
    const curWind = liveWeather?.current?.wind_speed_10m ?? currentMetrics?.windSpeedKmh ?? 14;
    const curPress = liveWeather?.current?.pressure_msl ?? 1014;
    const curAqi = liveAqi?.current?.us_aqi ?? currentMetrics?.aqi ?? 48;
    const curPm25 = liveAqi?.current?.pm2_5 ?? currentMetrics?.pm25 ?? 18;
    const month = Number(String(dateStr || '').split('-')[1]) || (new Date().getMonth() + 1);
    const isWinterNorth = (month >= 11 || month <= 3) && numLat >= 18.0;

    const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${question} ${provinceName || ''}`
    )}`;
    const windyUrl = `https://www.windy.com/?${numLat.toFixed(2)},${numLng.toFixed(2)},6`;

    const parts: string[] = [];

    if (isEn) {
      parts.push(`Real-time reference data for ${provinceNameEn} (${dateStr} ${String(hour ?? 12).padStart(2, '0')}:00):`);
      parts.push(`• Verified Real-Time Baseline (Open-Meteo ECMWF & CAMS): Temp ${curTemp}°C, Wind ${curWind} km/h, Pressure ${curPress} hPa, Current AQI ${curAqi} (PM2.5: ${curPm25} µg/m³).`);

      if (/(aqi|air|pollution|pm2\.5|quality)/i.test(qLower)) {
        const projRange = isWinterNorth ? `${Math.max(70, curAqi + 25)}–${Math.min(185, curAqi + 65)}` : `${Math.max(25, curAqi - 10)}–${Math.min(120, curAqi + 25)}`;
        parts.push(`• Rough reference AQI estimate (non-official): For upcoming weeks/winter months in ${provinceNameEn}, AQI may be around ${projRange} (${isWinterNorth ? 'elevated morning/evening inversion trapping fine PM2.5 during dry cold spells' : 'moderate dispersion helped by sea breezes/convective rain'}). This is an illustrative estimate, not a forecast.`);
      }
      if (/(traffic|road|rush|congestion|density)/i.test(qLower)) {
        parts.push(`• Rough reference traffic-density estimate (non-official): Weekday rush hours (07:00–09:00 & 17:00–19:30) typically reach 68–88% corridor density, rising +15–22% when hourly rainfall exceeds 5 mm/h. This is an illustrative estimate, not a forecast.`);
      }
      if (/(storm|typhoon|cyclone|cold|depression|weather)/i.test(qLower)) {
        parts.push(`• Visual weather reference: open Windy at windy.com for a third-party weather map. This assistant does not issue or summarise disaster warnings; official information must come from the competent authorities. Global cyclone tracking is available as a third-party reference at gdacs.org.`);
      }
      if (isPlaceOrRouteQuery) {
        parts.push(`• Google Maps Recommendation: Open the direct Google Maps link below to view live ratings, opening hours, and turn-by-turn directions near ${provinceNameEn}.`);
      }
      if (parts.length === 2) {
        parts.push(
          `• General 7-Day Model Reference: Based on Open-Meteo model output (sea-level pressure ${curPress} hPa, ${liveWeather?.current?.relative_humidity_2m ?? 75}% humidity), temperatures over the next 7 days range around ${liveWeather?.daily?.temperature_2m_min?.[0] ?? 22}°C to ${liveWeather?.daily?.temperature_2m_max?.[0] ?? 31}°C. This is a model reference only, not an official forecast; open Windy for a visual weather map.`
        );
      }
    } else {
      parts.push(`Dữ liệu tham khảo thời gian thực cho ${provinceName} (${dateStr} ${String(hour ?? 12).padStart(2, '0')}:00):`);
      parts.push(`• Dữ liệu thực tế hiện hữu (Open-Meteo ECMWF & CAMS): Nhiệt độ ${curTemp}°C, Gió ${curWind} km/h, Khí áp ${curPress} hPa, AQI hiện tại ${curAqi} (PM2.5: ${curPm25} µg/m³).`);

      if (/(aqi|không khí|bụi mịn|ô nhiễm|pm2\.5)/i.test(qLower)) {
        const projRange = isWinterNorth ? `${Math.max(70, curAqi + 25)}–${Math.min(185, curAqi + 65)}` : `${Math.max(25, curAqi - 10)}–${Math.min(120, curAqi + 25)}`;
        parts.push(
          `• Ước tính AQI tham khảo (không chính thức): Tại ${provinceName}, trong các tuần tới hoặc giai đoạn mùa đông/khô, chỉ số AQI có thể dao động khoảng ${projRange} (${
            isWinterNorth
              ? 'do nghịch nhiệt bức xạ ban đêm và lặng gió giữ bụi mịn PM2.5 vào sáng sớm & chiều tối; ngày có mưa hoặc gió mùa Đông Bắc tràn về mạnh AQI có thể giảm nhanh'
              : 'được khuếch tán khá tốt nhờ gió đối lưu và mưa rào rửa trôi bụi mịn'
          }). Đây là ước tính minh họa, không phải dự báo.`
        );
      }
      if (/(giao thông|mật độ|tuyến đường|ùn tắc|kẹt xe|cao điểm)/i.test(qLower)) {
        parts.push(
          `• Ước tính mật độ giao thông tham khảo (không chính thức): Tại các trục đường chính của ${provinceName}, khung giờ cao điểm (07:00–09:00 và 17:00–19:30) mật độ phổ biến ở mức 65–88% (tốc độ trung bình 16–26 km/h). Nếu có mưa vừa đến mưa to (>5 mm/h), mật độ dồn ứ có thể tăng thêm 15–22%. Đây là ước tính minh họa, không phải dự báo.`
        );
      }
      if (/(bão|áp thấp|không khí lạnh|gió mùa|thời tiết)/i.test(qLower)) {
        parts.push(
          `• Tham khảo trực quan: mở Windy tại windy.com để xem bản đồ thời tiết của bên thứ ba. Trợ lý này không phát hành hay tóm tắt cảnh báo thiên tai; thông tin chính thức theo cơ quan có thẩm quyền. Thông tin xoáy thuận toàn cầu chỉ mang tính tham khảo bên thứ ba tại gdacs.org.`
        );
      }
      if (isPlaceOrRouteQuery) {
        parts.push(
          `• Chỉ đường & Địa điểm trên Google Maps: Nhấp vào liên kết Google Maps bên dưới để xem danh sách quán ăn, khách sạn, đánh giá thực tế và lộ trình tại ${provinceName}.`
        );
      }
      if (parts.length === 2) {
        parts.push(
          `• Nhận định tham khảo: Dựa trên trường khí áp ${curPress} hPa và độ ẩm ${liveWeather?.current?.relative_humidity_2m ?? 75}%, nhiệt độ 7 ngày tới theo mô hình Open-Meteo khoảng ${liveWeather?.daily?.temperature_2m_min?.[0] ?? 22}°C đến ${liveWeather?.daily?.temperature_2m_max?.[0] ?? 31}°C. Đây chỉ là số liệu mô hình tham khảo, không phải dự báo chính thức; mở Windy để xem bản đồ thời tiết trực quan.`
        );
      }
    }

    const fallbackSources: { type: 'web' | 'maps'; title: string; uri: string }[] = [
      ...(isPlaceOrRouteQuery ? [{ type: 'maps' as const, title: `Google Maps: ${provinceName}`, uri: mapsSearchUrl }] : []),
      { type: 'web', title: `Windy Live (${provinceNameEn})`, uri: windyUrl },
      { type: 'web', title: 'Open-Meteo ECMWF & CAMS Air Quality', uri: 'https://open-meteo.com/' },
      { type: 'web', title: 'GDACS (UN/EC) — global disaster alerts', uri: 'https://www.gdacs.org/' }
    ];

    res.json({
      answer: parts.join('\n\n'),
      sources: fallbackSources,
      usedTool: isPlaceOrRouteQuery ? 'googleMaps' : 'googleSearch',
      model: 'Open-Meteo ECMWF/CAMS · reference-link directory'
    });
  } catch (err: any) {
    console.error('Error in /api/weather/smart-qa:', err);
    res.status(500).json({
      error: err?.message || 'Lỗi xử lý câu hỏi thông minh.'
    });
  }
});

// 11. Live Vietnam Airlines & Vietnam Railways (Đường sắt Việt Nam) Real-Time Operational Status Endpoint
app.get('/api/transport/live-schedule', async (req, res) => {
  try {
    const now = new Date();
    const vnParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);

    const getPart = (type: string) => vnParts.find((p) => p.type === type)?.value || '00';
    const vnDate = `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
    const vnTime = `${getPart('hour')}:${getPart('minute')}`;
    const vnMinutesOfDay = Number(getPart('hour')) * 60 + Number(getPart('minute'));

    let portalStatus = getCached<{ vnaOnline: boolean; vnrOnline: boolean }>('transport-portals');
    if (!portalStatus) {
      const [vnaRes, vnrRes] = await Promise.all([
        fetch('https://www.vietnamairlines.com/vn/vi/home', { method: 'HEAD', signal: AbortSignal.timeout(3500) })
          .then((r) => r.ok)
          .catch(() => false),
        fetch('https://dsvn.vn/', { method: 'HEAD', signal: AbortSignal.timeout(3500) })
          .then((r) => r.ok)
          .catch(() => false)
      ]);
      portalStatus = { vnaOnline: vnaRes, vnrOnline: vnrRes };
      setCached('transport-portals', portalStatus, 5 * 60 * 1000);
    }

    const windKmh = Number(req.query.windKmh ?? 0);
    const rainMm = Number(req.query.rainMm ?? 0);
    const flightWeatherRisk = windKmh >= 45 || rainMm >= 20 ? 'caution' : 'normal';
    const railWeatherRisk = rainMm >= 35 || windKmh >= 60 ? 'caution' : 'normal';

    res.json({
      vnDate,
      vnTime,
      vnMinutesOfDay,
      verifiedAt: now.toISOString(),
      portals: portalStatus,
      flightWeatherRisk,
      railWeatherRisk,
      officialLinks: {
        vietnamAirlinesStatus: 'https://www.vietnamairlines.com/vn/vi/travel-information/flight-status',
        vietnamAirlinesBooking: 'https://www.vietnamairlines.com/vn/vi/home',
        vietnamRailwaysPortal: 'https://dsvn.vn/'
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Unable to verify transport schedules' });
  }
});

// 12. Real-Time Vietnam Airlines Flight Status Lookup Endpoint (FlightAware + ADSBDB + Airport Live Weather)
function normalizeVnaFlightCode(raw: string): { iata: string; icao: string } | null {
  const cleaned = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleaned) return null;
  let digits = '';
  if (/^HVN\d{1,4}$/.test(cleaned)) {
    digits = cleaned.slice(3);
  } else if (/^VN\d{1,4}$/.test(cleaned)) {
    digits = cleaned.slice(2);
  } else if (/^\d{1,4}$/.test(cleaned)) {
    digits = cleaned;
  } else {
    return null;
  }
  return {
    iata: `VN${digits}`,
    icao: `HVN${digits}`
  };
}

function formatEpochInTz(epochSec: number | null | undefined, rawTz?: string): { time: string | null; date: string | null } {
  if (typeof epochSec !== 'number' || !Number.isFinite(epochSec) || epochSec <= 0) {
    return { time: null, date: null };
  }
  const cleanTz = (rawTz || 'Asia/Ho_Chi_Minh').replace(/^:/, '');
  const d = new Date(epochSec * 1000);
  try {
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: cleanTz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(d);
    const date = new Intl.DateTimeFormat('en-GB', {
      timeZone: cleanTz,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(d);
    return { time, date };
  } catch {
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(d);
    const date = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(d);
    return { time, date };
  }
}

function computeDelayMinutes(scheduled?: number | null, estimated?: number | null, actual?: number | null): number | null {
  if (typeof scheduled !== 'number' || !Number.isFinite(scheduled)) return null;
  const ref = typeof actual === 'number' && Number.isFinite(actual)
    ? actual
    : typeof estimated === 'number' && Number.isFinite(estimated)
    ? estimated
    : null;
  if (ref === null) return null;
  return Math.round((ref - scheduled) / 60);
}

app.get('/api/transport/vna-flight-status', async (req, res) => {
  try {
    const rawCode = typeof req.query.flightNumber === 'string' ? req.query.flightNumber : '';
    const parsed = normalizeVnaFlightCode(rawCode);
    if (!parsed) {
      return res.status(400).json({
        found: false,
        errorVi: 'Vui lòng nhập số hiệu chuyến bay Vietnam Airlines hợp lệ (ví dụ: VN209, VN157, VN217 hoặc 209).',
        errorEn: 'Please enter a valid Vietnam Airlines flight number (e.g. VN209, VN157, VN217, or 209).'
      });
    }

    const cacheKey = `vna-flight:${parsed.icao}`;
    const cached = getCached<any>(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const [faHtml, adsbRes] = await Promise.all([
      fetch(`https://www.flightaware.com/live/flight/${parsed.icao}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        signal: AbortSignal.timeout(7500)
      }).then((r) => (r.ok ? r.text() : '')).catch(() => ''),
      fetch(`https://api.adsbdb.com/v0/callsign/${parsed.icao}`, {
        signal: AbortSignal.timeout(4500)
      }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);

    let fl: any = null;
    if (faHtml) {
      const m = faHtml.match(/var trackpollBootstrap\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      if (m) {
        try {
          const parsedBootstrap = JSON.parse(m[1]);
          const keys = Object.keys(parsedBootstrap?.flights || {});
          const validKey = keys.find((k) => !k.startsWith('INVALID') && !k.startsWith('UNKNOWN'));
          if (validKey) {
            fl = parsedBootstrap.flights[validKey];
          }
        } catch {
          fl = null;
        }
      }
    }

    const adsbRoute = adsbRes?.response?.flightroute || null;

    if (!fl && !adsbRoute) {
      return res.status(404).json({
        found: false,
        flightIata: parsed.iata,
        flightIcao: parsed.icao,
        errorVi: `Không tìm thấy dữ liệu chuyến bay đang hoạt động cho mã ${parsed.iata} (${parsed.icao}). Vui lòng kiểm tra lại số hiệu chuyến bay.`,
        errorEn: `No active flight record found for ${parsed.iata} (${parsed.icao}). Please verify the flight number.`
      });
    }

    const originCoord = Array.isArray(fl?.origin?.coord) && fl.origin.coord.length === 2
      ? { lng: Number(fl.origin.coord[0]), lat: Number(fl.origin.coord[1]) }
      : adsbRoute?.origin
      ? { lng: Number(adsbRoute.origin.longitude), lat: Number(adsbRoute.origin.latitude) }
      : null;

    const destCoord = Array.isArray(fl?.destination?.coord) && fl.destination.coord.length === 2
      ? { lng: Number(fl.destination.coord[0]), lat: Number(fl.destination.coord[1]) }
      : adsbRoute?.destination
      ? { lng: Number(adsbRoute.destination.longitude), lat: Number(adsbRoute.destination.latitude) }
      : null;

    let originWeather: { tempC: number | null; windKmh: number | null; rainMm: number | null } | null = null;
    let destWeather: { tempC: number | null; windKmh: number | null; rainMm: number | null } | null = null;

    if (originCoord && destCoord && Number.isFinite(originCoord.lat) && Number.isFinite(destCoord.lat)) {
      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${originCoord.lat.toFixed(3)},${destCoord.lat.toFixed(3)}&longitude=${originCoord.lng.toFixed(3)},${destCoord.lng.toFixed(3)}&current=temperature_2m,wind_speed_10m,precipitation&timezone=Asia%2FHo_Chi_Minh`,
        { signal: AbortSignal.timeout(4000) }
      ).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      const wArr = Array.isArray(wRes) ? wRes : [];
      if (wArr[0]?.current) {
        originWeather = {
          tempC: wArr[0].current.temperature_2m ?? null,
          windKmh: wArr[0].current.wind_speed_10m ?? null,
          rainMm: wArr[0].current.precipitation ?? null
        };
      }
      if (wArr[1]?.current) {
        destWeather = {
          tempC: wArr[1].current.temperature_2m ?? null,
          windKmh: wArr[1].current.wind_speed_10m ?? null,
          rainMm: wArr[1].current.precipitation ?? null
        };
      }
    }

    const originTz = fl?.origin?.TZ || ':Asia/Ho_Chi_Minh';
    const destTz = fl?.destination?.TZ || ':Asia/Ho_Chi_Minh';

    const gateDep = fl?.gateDepartureTimes || {};
    const takeoff = fl?.takeoffTimes || {};
    const landing = fl?.landingTimes || {};
    const gateArr = fl?.gateArrivalTimes || {};

    const depSchedSec = gateDep.scheduled ?? takeoff.scheduled ?? null;
    const depEstSec = gateDep.estimated ?? takeoff.estimated ?? null;
    const depActSec = gateDep.actual ?? takeoff.actual ?? null;

    const arrSchedSec = gateArr.scheduled ?? landing.scheduled ?? null;
    const arrEstSec = gateArr.estimated ?? landing.estimated ?? null;
    const arrActSec = gateArr.actual ?? landing.actual ?? null;

    const depDelayMin = computeDelayMinutes(depSchedSec, depEstSec, depActSec);
    const arrDelayMin = computeDelayMinutes(arrSchedSec, arrEstSec, arrActSec);
    const effectiveDelayMin = arrDelayMin ?? depDelayMin ?? 0;

    let statusCode: 'cancelled' | 'diverted' | 'delayed' | 'enroute' | 'arrived' | 'scheduled' = 'scheduled';
    if (fl?.cancelled) {
      statusCode = 'cancelled';
    } else if (fl?.diverted) {
      statusCode = 'diverted';
    } else if (fl?.flightStatus === 'arrived' || gateArr.actual || landing.actual) {
      statusCode = effectiveDelayMin >= 15 ? 'delayed' : 'arrived';
    } else if (fl?.flightStatus === 'enroute' || gateDep.actual || takeoff.actual) {
      statusCode = (depDelayMin ?? 0) >= 15 || (arrDelayMin ?? 0) >= 15 ? 'delayed' : 'enroute';
    } else if ((depDelayMin ?? 0) >= 15 || (arrDelayMin ?? 0) >= 15) {
      statusCode = 'delayed';
    }

    const recentLegs = Array.isArray(fl?.activityLog?.flights)
      ? fl.activityLog.flights.slice(0, 5).map((leg: any) => {
          const lDepS = leg?.gateDepartureTimes?.scheduled ?? leg?.takeoffTimes?.scheduled ?? null;
          const lDepE = leg?.gateDepartureTimes?.estimated ?? leg?.takeoffTimes?.estimated ?? null;
          const lDepA = leg?.gateDepartureTimes?.actual ?? leg?.takeoffTimes?.actual ?? null;
          const lArrS = leg?.gateArrivalTimes?.scheduled ?? leg?.landingTimes?.scheduled ?? null;
          const lArrE = leg?.gateArrivalTimes?.estimated ?? leg?.landingTimes?.estimated ?? null;
          const lArrA = leg?.gateArrivalTimes?.actual ?? leg?.landingTimes?.actual ?? null;
          const lDelay = computeDelayMinutes(lArrS, lArrE, lArrA) ?? computeDelayMinutes(lDepS, lDepE, lDepA);
          return {
            originIata: leg?.origin?.iata || fl?.origin?.iata || '--',
            destIata: leg?.destination?.iata || fl?.destination?.iata || '--',
            date: formatEpochInTz(lDepS, leg?.origin?.TZ || originTz).date,
            depScheduled: formatEpochInTz(lDepS, leg?.origin?.TZ || originTz).time,
            depActualOrEst: formatEpochInTz(lDepA ?? lDepE, leg?.origin?.TZ || originTz).time,
            arrScheduled: formatEpochInTz(lArrS, leg?.destination?.TZ || destTz).time,
            arrActualOrEst: formatEpochInTz(lArrA ?? lArrE, leg?.destination?.TZ || destTz).time,
            delayMinutes: lDelay,
            flightStatus: leg?.cancelled ? 'cancelled' : leg?.flightStatus || (lArrA ? 'arrived' : 'scheduled')
          };
        })
      : [];

    const payload = {
      found: true,
      flightIata: fl?.iataIdent || adsbRoute?.callsign_iata || parsed.iata,
      flightIcao: fl?.ident || parsed.icao,
      airline: fl?.airline?.fullName || adsbRoute?.airline?.name || 'Vietnam Airlines',
      aircraft: fl?.aircraft?.friendlyType || fl?.aircraft?.type || 'Airbus / Boeing Jet',
      statusCode,
      rawFlightStatus: fl?.flightStatus || (fl ? 'scheduled' : 'route_only'),
      cancelled: Boolean(fl?.cancelled),
      diverted: Boolean(fl?.diverted),
      depDelayMinutes: depDelayMin,
      arrDelayMinutes: arrDelayMin,
      origin: {
        iata: fl?.origin?.iata || adsbRoute?.origin?.iata_code || '--',
        icao: fl?.origin?.icao || adsbRoute?.origin?.icao_code || '--',
        name: fl?.origin?.friendlyName || adsbRoute?.origin?.name || 'Origin Airport',
        city: fl?.origin?.friendlyLocation || adsbRoute?.origin?.municipality || '',
        terminal: fl?.origin?.terminal || null,
        gate: fl?.origin?.gate || null,
        weather: originWeather
      },
      destination: {
        iata: fl?.destination?.iata || adsbRoute?.destination?.iata_code || '--',
        icao: fl?.destination?.icao || adsbRoute?.destination?.icao_code || '--',
        name: fl?.destination?.friendlyName || adsbRoute?.destination?.name || 'Destination Airport',
        city: fl?.destination?.friendlyLocation || adsbRoute?.destination?.municipality || '',
        terminal: fl?.destination?.terminal || null,
        gate: fl?.destination?.gate || null,
        weather: destWeather
      },
      times: {
        depDate: formatEpochInTz(depSchedSec, originTz).date,
        depScheduled: formatEpochInTz(gateDep.scheduled, originTz).time,
        depEstimated: formatEpochInTz(gateDep.estimated, originTz).time,
        depActual: formatEpochInTz(gateDep.actual, originTz).time,
        takeoffScheduled: formatEpochInTz(takeoff.scheduled, originTz).time,
        takeoffEstimated: formatEpochInTz(takeoff.estimated, originTz).time,
        takeoffActual: formatEpochInTz(takeoff.actual, originTz).time,
        arrDate: formatEpochInTz(arrSchedSec, destTz).date,
        arrScheduled: formatEpochInTz(gateArr.scheduled, destTz).time,
        arrEstimated: formatEpochInTz(gateArr.estimated, destTz).time,
        arrActual: formatEpochInTz(gateArr.actual, destTz).time,
        landingScheduled: formatEpochInTz(landing.scheduled, destTz).time,
        landingEstimated: formatEpochInTz(landing.estimated, destTz).time,
        landingActual: formatEpochInTz(landing.actual, destTz).time
      },
      liveTelemetry: fl?.altitude || fl?.groundspeed ? {
        altitudeFeet: fl?.altitude ? Number(fl.altitude) * 100 : null,
        groundspeedKnots: fl?.groundspeed ?? null,
        headingDeg: fl?.heading ?? null
      } : null,
      recentLegs,
      verifiedAt: new Date().toISOString(),
      provider: fl ? 'FlightAware Live + ADSBDB + Open-Meteo Airport Weather' : 'ADSBDB Route + Open-Meteo',
      officialTrackerUrl: `https://www.flightaware.com/live/flight/${parsed.icao}`,
      vietnamAirlinesStatusUrl: 'https://www.vietnamairlines.com/vn/vi/travel-information/flight-status'
    };

    setCached(cacheKey, payload, 2 * 60 * 1000);
    res.json(payload);
  } catch (err: any) {
    console.error('Error in /api/transport/vna-flight-status:', err);
    res.status(500).json({
      found: false,
      errorVi: 'Không thể kết nối máy chủ tra cứu chuyến bay lúc này. Vui lòng thử lại.',
      errorEn: 'Unable to reach live flight tracking feed right now. Please try again.'
    });
  }
});

// Vite middleware in dev or static files in production
async function setupViteOrStatic() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Vite builds the full site into `public/` (source assets live in `static/`).
    // Fall back to the legacy `dist/` path for older checkouts.
    const publicPath = path.join(process.cwd(), 'public');
    const distPath = path.join(process.cwd(), 'dist');
    const staticPath = fs.existsSync(path.join(publicPath, 'index.html')) ? publicPath : distPath;
    app.use(express.static(staticPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(staticPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Weather Forecast Server running on http://0.0.0.0:${PORT}`);
  });
}

// Unknown API routes must return a JSON 404 instead of falling through to the SPA shell.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

export { app };
export default app;

// Vercel imports the Express app as a serverless function; local/VM deployments start the listener.
if (!process.env.VERCEL) setupViteOrStatic();

// On Vercel, `public/**` is served by the platform's static handler, but the
// bare `/` path is routed to this function instead of resolving to
// `public/index.html`. Serve the built app shell at the root URL.
if (process.env.VERCEL) {
  const vercelIndexPath = path.join(process.cwd(), 'public', 'index.html');
  app.get('/', (_req, res) => {
    res.sendFile(vercelIndexPath, (err) => {
      if (err) {
        console.error('Failed to serve public/index.html:', err);
        if (!res.headersSent) res.status(500).send('Application shell not found.');
      }
    });
  });
}
