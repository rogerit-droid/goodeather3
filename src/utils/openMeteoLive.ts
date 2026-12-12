import { LiveTelemetryPayload } from '../data/localUtilitiesData';

const TIMEZONE = 'Asia%2FHo_Chi_Minh';

function daysFromToday(dateStr: string): number {
  const now = new Date();
  const vnToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
  const [ty, tm, td] = vnToday.split('-').map(Number);
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000);
}

/**
 * Browser-side fallback used only when the Vercel API route is unavailable.
 * Open-Meteo allows CORS, so the UI can still show real observations instead
 * of silently falling back to the seasonal synthetic model.
 */
export async function fetchLiveWeatherDirect(options: {
  lat: number;
  lng: number;
  date: string;
  hour: number;
  isCoastal: boolean;
}): Promise<LiveTelemetryPayload | null> {
  const { lat, lng, date, hour, isCoastal } = options;
  const diffDays = daysFromToday(date);
  if (diffDays > 15) return null;

  const isArchive = diffDays < -5;
  const weatherUrl = isArchive
    ? `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,weather_code,surface_pressure,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=${TIMEZONE}&start_date=${date}&end_date=${date}`
    : `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,surface_pressure,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,cape&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=${TIMEZONE}&start_date=${date}&end_date=${date}`;

  const aqiUrl = !isArchive
    ? `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&hourly=pm10,pm2_5,nitrogen_dioxide,ozone,us_aqi&timezone=${TIMEZONE}&start_date=${date}&end_date=${date}`
    : null;

  const marineUrl = !isArchive && isCoastal
    ? `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&hourly=wave_height,wave_period&timezone=${TIMEZONE}&start_date=${date}&end_date=${date}`
    : null;

  try {
    const [weatherResp, aqiResp, marineResp] = await Promise.allSettled([
      fetch(weatherUrl).then((response) => (response.ok ? response.json() : null)),
      aqiUrl ? fetch(aqiUrl).then((response) => (response.ok ? response.json() : null)) : Promise.resolve(null),
      marineUrl ? fetch(marineUrl).then((response) => (response.ok ? response.json() : null)) : Promise.resolve(null)
    ]);

    const wData = weatherResp.status === 'fulfilled' ? weatherResp.value : null;
    const aData = aqiResp.status === 'fulfilled' ? aqiResp.value : null;
    const mData = marineResp.status === 'fulfilled' ? marineResp.value : null;

    const temps: number[] = wData?.hourly?.temperature_2m;
    if (!Array.isArray(temps) || temps.length === 0) return null;

    const rains: number[] = wData.hourly.precipitation || [];
    const dailyMinRaw = wData.daily?.temperature_2m_min?.[0];
    const dailyMaxRaw = wData.daily?.temperature_2m_max?.[0];
    const dailyRainRaw = wData.daily?.precipitation_sum?.[0];

    const hourly24 = {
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
    };

    const idx = Math.min(hour, Math.max(0, (hourly24.temps.length || 1) - 1));
    const visMeters = hourly24.visibilities?.[idx];

    return {
      available: true,
      provider: isArchive
        ? 'Open-Meteo ERA5 Historical Reanalysis'
        : 'Open-Meteo (ECMWF / GFS / ICON) · CAMS Air Quality · Marine',
      date,
      fetchedAt: new Date().toISOString(),
      timezone: 'Asia/Ho_Chi_Minh',
      daily: {
        tempMin: typeof dailyMinRaw === 'number' ? Math.round(dailyMinRaw * 10) / 10 : Math.min(...temps),
        tempMax: typeof dailyMaxRaw === 'number' ? Math.round(dailyMaxRaw * 10) / 10 : Math.max(...temps),
        rainSum: typeof dailyRainRaw === 'number' ? Math.round(dailyRainRaw * 10) / 10 : Math.round(rains.reduce((sum, value) => sum + (Number(value) || 0), 0) * 10) / 10,
        windMaxKmh: wData.daily?.wind_speed_10m_max?.[0] ?? null,
        windGustMaxKmh: wData.daily?.wind_gusts_10m_max?.[0] ?? null,
        weatherCodeWmo: wData.daily?.weather_code?.[0] ?? null
      },
      tempC: hourly24.temps?.[idx] ?? null,
      feelsLikeC: hourly24.feelsLikes?.[idx] ?? null,
      humidity: hourly24.humidities?.[idx] ?? null,
      dewPointC: hourly24.dewPoints?.[idx] ?? null,
      pressureHpa: hourly24.pressures?.[idx] ?? null,
      rainMm: hourly24.rains?.[idx] ?? null,
      rainProb: hourly24.rainProbs?.[idx] ?? null,
      weatherCodeWmo: hourly24.weatherCodes?.[idx] ?? null,
      cloudCoverPercent: hourly24.cloudCovers?.[idx] ?? null,
      visibilityKm: typeof visMeters === 'number' ? Math.round((visMeters / 1000) * 10) / 10 : null,
      windSpeedKmh: hourly24.winds?.[idx] ?? null,
      windAzimuthDeg: hourly24.windDirs?.[idx] ?? null,
      windGustKmh: hourly24.windGusts?.[idx] ?? null,
      uvIndex: hourly24.uvIndices?.[idx] ?? null,
      capeJkg: hourly24.capes?.[idx] ?? null,
      aqi: hourly24.aqis?.[idx] ?? null,
      pm25: hourly24.pm25s?.[idx] ?? null,
      pm10: hourly24.pm10s?.[idx] ?? null,
      o3: hourly24.o3s?.[idx] ?? null,
      no2: hourly24.no2s?.[idx] ?? null,
      waveHeightMeters: hourly24.waveHeights?.[idx] ?? null,
      wavePeriodSec: hourly24.wavePeriods?.[idx] ?? null,
      hourly24
    };
  } catch {
    return null;
  }
}
