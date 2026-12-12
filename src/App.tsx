import React, { useState, useEffect, useMemo } from 'react';
import {
  DayForecast,
  StationForecast,
  Language,
  VietnamRegion
} from './types';
import { generateForecastForDate } from './data/weatherData';
import { Navbar } from './components/Navbar';
import { ForecastQueryBar } from './components/ForecastQueryBar';
import { HazardEarlyWarningPanel } from './components/HazardEarlyWarningPanel';
import { WeatherDetailDashboard } from './components/WeatherDetailDashboard';
import {
  LiveWindyWeatherMap,
  ProvinceLiveItem,
  EastSeaWindVector
} from './components/LiveWindyWeatherMap';
import { InteractiveWeatherMap } from './components/InteractiveWeatherMap';
import { StationInspector } from './components/StationInspector';
import { RegionalGrid } from './components/RegionalGrid';
import {
  VIETNAM_34_PROVINCES,
  Province34,
  findProvince34ById
} from './data/provinces34';
import { LiveTelemetryPayload } from './data/localUtilitiesData';
import {
  saveRecentWeatherSnapshot,
  getRecentWeatherSnapshot
} from './utils/offlineWeatherCache';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AuthModal } from './components/AuthModal';
import { AIReaderModal } from './components/AIReaderModal';
import { AdminDashboard } from './components/AdminDashboard';
import { auth, logout, recordActivity } from './lib/firebaseAuth';
import { onAuthStateChanged } from 'firebase/auth';
import { LocationHero } from './components/LocationHero';
import { getVietnamClock, getVietnamDateString, getVietnamHour } from './utils/vietnamTime';
import { fetchLiveWeatherDirect } from './utils/openMeteoLive';

function degToCompassVi(deg: number | null | undefined): string {
  if (typeof deg !== 'number') return 'Đông Bắc (NE)';
  const dirs = [
    'Bắc (N)',
    'Đông Bắc (NE)',
    'Đông (E)',
    'Đông Nam (SE)',
    'Nam (S)',
    'Tây Nam (SW)',
    'Tây (W)',
    'Tây Bắc (NW)'
  ];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function wmoToStationSummary(
  code: number | null | undefined,
  rain24h: number,
  tempMax: number
): {
  code: StationForecast['weatherCode'];
  vi: string;
  en: string;
} {
  if (typeof code === 'number' && code >= 95) {
    return { code: 'thunderstorm', vi: 'Có dông sét và mưa rào', en: 'Thunderstorms and rain showers' };
  }
  if (rain24h >= 50 || (typeof code === 'number' && code >= 80)) {
    return { code: 'heavy_rain', vi: 'Mưa vừa đến mưa to trong ngày', en: 'Moderate to heavy rainfall' };
  }
  if (rain24h >= 10 || (typeof code === 'number' && code >= 61)) {
    return { code: 'moderate_rain', vi: 'Có mưa rào rải rác', en: 'Scattered rain showers' };
  }
  if (rain24h > 0.3 || (typeof code === 'number' && code >= 51)) {
    return { code: 'light_rain', vi: 'Có mưa nhỏ vài nơi', en: 'Light rain / drizzle' };
  }
  if (code === 45 || code === 48) {
    return { code: 'fog', vi: 'Sương mù nhẹ, trời ẩm', en: 'Morning fog / mist' };
  }
  if (code === 3) {
    return { code: 'cloudy', vi: 'Nhiều mây, tạnh ráo', en: 'Overcast, mostly dry' };
  }
  if (tempMax >= 35) {
    return { code: 'heatwave', vi: 'Trời nắng nóng gay gắt', en: 'Hot and sunny' };
  }
  if (code === 1 || code === 2) {
    return { code: 'sunny_intervals', vi: 'Có mây, nắng gián đoạn', en: 'Partly cloudy, sunny intervals' };
  }
  return { code: 'clear', vi: 'Trời quang mây, nắng đẹp', en: 'Clear and sunny' };
}

function mapRegionToVietnamRegion(prov: Province34): VietnamRegion {
  if (prov.region === 'north') {
    return prov.elevationM >= 300 ? 'tay_bac_bo' : 'dong_bang_song_hong';
  }
  if (prov.region === 'central') {
    return prov.elevationM >= 400 ? 'tay_nguyen' : 'trung_trung_bo';
  }
  return prov.isCoastal ? 'tay_nam_bo' : 'dong_nam_bo';
}

function buildLiveStations34(
  baseForecast: DayForecast,
  provincesLiveMap: Record<string, ProvinceLiveItem> | null
): StationForecast[] {
  if (!provincesLiveMap) return baseForecast.stations;

  return VIETNAM_34_PROVINCES.map((prov) => {
    const live = provincesLiveMap[prov.id];
    const fallbackTemplate =
      baseForecast.stations.find((s) => s.macroRegion === prov.region) || baseForecast.stations[0];

    if (!live || typeof live.tempMax !== 'number' || typeof live.tempMin !== 'number') {
      return {
        ...fallbackTemplate,
        id: prov.id,
        name: prov.name,
        nameEn: prov.nameEn,
        province: prov.name,
        provinceEn: prov.nameEn,
        macroRegion: prov.region,
        region: mapRegionToVietnamRegion(prov),
        regionName: prov.regionLabelVi,
        regionNameEn: prov.regionLabelEn,
        lat: prov.lat,
        lng: prov.lng
      };
    }

    const tempMin = Math.round(live.tempMin);
    const tempMax = Math.round(live.tempMax);
    const rainMm24h = Math.round((live.rainSum24h ?? 0) * 10) / 10;
    const windSpeedKmh = live.windKmh ?? fallbackTemplate.windSpeedKmh;
    const windGustKmh = live.windGustKmh ?? Math.max(windSpeedKmh + 8, fallbackTemplate.windGustKmh);
    const windDirection = degToCompassVi(live.windDirDeg);
    const cond = wmoToStationSummary(live.weatherCodeWmo, rainMm24h, tempMax);
    const floodRisk: StationForecast['floodRisk'] =
      rainMm24h >= 100 ? 'critical' : rainMm24h >= 50 ? 'high' : rainMm24h >= 15 ? 'moderate' : 'low';
    const landslideRisk: StationForecast['landslideRisk'] =
      prov.elevationM >= 200 && rainMm24h >= 80
        ? 'critical'
        : prov.elevationM >= 150 && rainMm24h >= 40
        ? 'high'
        : prov.elevationM >= 150 && rainMm24h >= 15
        ? 'moderate'
        : 'low';

    return {
      ...fallbackTemplate,
      id: prov.id,
      name: prov.name,
      nameEn: prov.nameEn,
      province: prov.name,
      provinceEn: prov.nameEn,
      macroRegion: prov.region,
      region: mapRegionToVietnamRegion(prov),
      regionName: prov.regionLabelVi,
      regionNameEn: prov.regionLabelEn,
      lat: prov.lat,
      lng: prov.lng,
      tempMin,
      tempMax,
      feelsLike: Math.round(live.tempC ?? (tempMin + tempMax) / 2),
      rainMm24h,
      pop: live.rainProb ?? (rainMm24h >= 5 ? 75 : rainMm24h > 0 ? 45 : 15),
      humidity: live.humidity ?? fallbackTemplate.humidity,
      pressureHpa: live.pressureHpa ?? fallbackTemplate.pressureHpa,
      windDirection,
      windSpeedKmh,
      windGustKmh,
      conditionSummary: cond.vi,
      conditionSummaryEn: cond.en,
      weatherCode: cond.code,
      floodRisk,
      landslideRisk,
      ecmwfRain: rainMm24h,
      gfsRain: rainMm24h,
      jmaRain: rainMm24h,
      aiEnsembleRain: rainMm24h
    };
  });
}

function findMatchingStation(stations: StationForecast[], prov: Province34): StationForecast {
  const match =
    stations.find(
      (s) =>
        s.id.toLowerCase() === prov.id.toLowerCase() ||
        s.name.toLowerCase().includes(prov.shortName.toLowerCase()) ||
        prov.shortName.toLowerCase().includes(s.name.toLowerCase()) ||
        s.province.toLowerCase().includes(prov.shortName.toLowerCase())
    ) || stations.find((s) => s.macroRegion === prov.region);
  return match || stations[0];
}

export default function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [lang, setLang] = useState<Language>('vi');
  const [activeTab, setActiveTab] = useState<'forecast' | 'map' | 'stations'>('forecast');
  const [mapMode, setMapMode] = useState<'live' | 'graphic'>('live');

  useEffect(() => onAuthStateChanged(auth, (user) => {
    setCurrentUserEmail(user?.email ?? null);
  }), []);

  const handleLogout = async () => {
    try { await recordActivity('logout'); } catch (error) { console.warn('Could not record logout activity:', error); }
    try {
      await logout();
      setIsAdminOpen(false);
      setIsAuthOpen(false);
    } catch (error) { console.error('GoodEather sign-out failed:', error); }
  };

  const initialDate = useMemo(() => getVietnamDateString(), []);
  const initialHour = useMemo(() => getVietnamHour(), []);

  // Refresh live weather every 10 minutes so an open tab does not keep stale data.
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setRefreshKey((key) => key + 1), 10 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const initialProvince = useMemo<Province34>(() => {
    const cached = getRecentWeatherSnapshot();
    if (cached?.selectedProvince?.id) {
      const match = VIETNAM_34_PROVINCES.find((p) => p.id === cached.selectedProvince?.id);
      if (match) return match;
    }
    return findProvince34ById('hanoi'); // TP. Hà Nội
  }, []);

  // Draft selections in the Query Bar (staged until user clicks "Xem")
  const [draftProvince, setDraftProvince] = useState<Province34>(initialProvince);
  const [draftDate, setDraftDate] = useState<string>(initialDate);
  const [draftHour, setDraftHour] = useState<number>(initialHour);

  // Active viewed selections (updated when user clicks "Xem")
  const [viewedProvince, setViewedProvince] = useState<Province34>(initialProvince);
  const [viewedDate, setViewedDate] = useState<string>(initialDate);
  const [viewedHour, setViewedHour] = useState<number>(initialHour);

  // Base Forecast metadata & fallback stations
  const [baseForecast, setBaseForecast] = useState<DayForecast>(() =>
    generateForecastForDate(initialDate)
  );

  // Real-Time Open-Meteo ECMWF/GFS/CAMS/Marine/ERA5 telemetry for selected province
  const [liveTelemetry, setLiveTelemetry] = useState<LiveTelemetryPayload | null>(null);

  // Batch Real-Time Open-Meteo ECMWF/GFS data for all 34 Vietnam provinces + East Sea wind grid
  const [provincesLiveMap, setProvincesLiveMap] = useState<Record<string, ProvinceLiveItem> | null>(null);
  const [eastSeaWindGrid, setEastSeaWindGrid] = useState<EastSeaWindVector[] | null>(null);

  // Offline indicator state
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [lastSyncFormatted, setLastSyncFormatted] = useState<string | null>(() => {
    const cached = getRecentWeatherSnapshot();
    return cached ? cached.formattedTimestamp : null;
  });

  const hasPendingChanges =
    draftProvince.id !== viewedProvince.id ||
    draftDate !== viewedDate ||
    draftHour !== viewedHour;

  // Build effective DayForecast using REAL 34-province Open-Meteo data when available
  const effectiveForecast = useMemo<DayForecast>(() => {
    const liveStations = buildLiveStations34(baseForecast, provincesLiveMap);
    return {
      ...baseForecast,
      stations: liveStations
    };
  }, [baseForecast, provincesLiveMap]);

  const selectedStation = useMemo<StationForecast>(() => {
    return findMatchingStation(effectiveForecast.stations, viewedProvince);
  }, [effectiveForecast.stations, viewedProvince]);

  // Slice liveTelemetry instantly from hourly24 when user clicks any hour 00:00..23:00
  const activeHourLiveTelemetry = useMemo<LiveTelemetryPayload | null>(() => {
    if (!liveTelemetry || !liveTelemetry.available) return null;
    const h24 = liveTelemetry.hourly24;
    if (!h24 || !Array.isArray(h24.temps) || h24.temps.length === 0) return liveTelemetry;

    const idx = Math.min(viewedHour, h24.temps.length - 1);
    const visM = h24.visibilities?.[idx];
    return {
      ...liveTelemetry,
      tempC: h24.temps[idx] ?? liveTelemetry.tempC,
      feelsLikeC: h24.feelsLikes?.[idx] ?? liveTelemetry.feelsLikeC,
      humidity: h24.humidities?.[idx] ?? liveTelemetry.humidity,
      dewPointC: h24.dewPoints?.[idx] ?? liveTelemetry.dewPointC,
      pressureHpa: h24.pressures?.[idx] ?? liveTelemetry.pressureHpa,
      rainMm: h24.rains?.[idx] ?? liveTelemetry.rainMm,
      rainProb: h24.rainProbs?.[idx] ?? liveTelemetry.rainProb,
      windSpeedKmh: h24.winds?.[idx] ?? liveTelemetry.windSpeedKmh,
      windAzimuthDeg: h24.windDirs?.[idx] ?? liveTelemetry.windAzimuthDeg,
      windGustKmh: h24.windGusts?.[idx] ?? liveTelemetry.windGustKmh,
      cloudCoverPercent: h24.cloudCovers?.[idx] ?? liveTelemetry.cloudCoverPercent,
      visibilityKm: typeof visM === 'number' ? Math.round((visM / 1000) * 10) / 10 : liveTelemetry.visibilityKm,
      uvIndex: h24.uvIndices?.[idx] ?? liveTelemetry.uvIndex,
      capeJkg: h24.capes?.[idx] ?? liveTelemetry.capeJkg,
      weatherCodeWmo: h24.weatherCodes?.[idx] ?? liveTelemetry.weatherCodeWmo,
      aqi: h24.aqis?.[idx] ?? liveTelemetry.aqi,
      pm25: h24.pm25s?.[idx] ?? liveTelemetry.pm25,
      pm10: h24.pm10s?.[idx] ?? liveTelemetry.pm10,
      o3: h24.o3s?.[idx] ?? liveTelemetry.o3,
      no2: h24.no2s?.[idx] ?? liveTelemetry.no2,
      waveHeightMeters: h24.waveHeights?.[idx] ?? liveTelemetry.waveHeightMeters,
      wavePeriodSec: h24.wavePeriods?.[idx] ?? liveTelemetry.wavePeriodSec
    };
  }, [liveTelemetry, viewedHour]);

  // 1. Fetch base forecast metadata & offline cache snapshot
  useEffect(() => {
    let isCancelled = false;
    const computedForecast = generateForecastForDate(viewedDate);
    setBaseForecast(computedForecast);

    fetch(`/api/weather/data?date=${encodeURIComponent(viewedDate)}&lang=${lang}`)
      .then((res) => {
        const isSwCached = res.headers.get('X-GoodEather-Offline-Cached') === 'true';
        setIsOfflineMode(isSwCached || !navigator.onLine);
        return res.json();
      })
      .then((data) => {
        if (isCancelled) return;
        const forecastObj: DayForecast | undefined = data.forecast || data.selectedForecast;
        if (forecastObj) {
          setBaseForecast(forecastObj);
          saveRecentWeatherSnapshot({
            date: viewedDate,
            forecast: forecastObj,
            selectedProvince: viewedProvince
          });
          setLastSyncFormatted(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setIsOfflineMode(!navigator.onLine);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [viewedDate, lang, viewedProvince]);

  // 2. Fetch live Open-Meteo ECMWF/GFS/CAMS/Marine/ERA5 telemetry for active province & date
  useEffect(() => {
    let isCancelled = false;

    const params = new URLSearchParams({
      lat: viewedProvince.lat.toString(),
      lng: viewedProvince.lng.toString(),
      date: viewedDate,
      hour: viewedHour.toString(),
      isCoastal: viewedProvince.isCoastal ? 'true' : 'false'
    });

    const loadLive = async () => {
      let payload: LiveTelemetryPayload | null = null;

      try {
        const res = await fetch(`/api/weather/live?${params.toString()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as LiveTelemetryPayload;
          if (data && data.available) payload = data;
        }
      } catch {
        payload = null;
      }

      // If the serverless API is unavailable (e.g. a Vercel routing failure),
      // still show real Open-Meteo observations instead of a synthetic model.
      if (!payload) {
        payload = await fetchLiveWeatherDirect({
          lat: viewedProvince.lat,
          lng: viewedProvince.lng,
          date: viewedDate,
          hour: viewedHour,
          isCoastal: viewedProvince.isCoastal
        });
      }

      if (!isCancelled) {
        setLiveTelemetry(payload);
      }
    };

    loadLive();

    return () => {
      isCancelled = true;
    };
  }, [viewedProvince.id, viewedProvince.lat, viewedProvince.lng, viewedProvince.isCoastal, viewedDate, viewedHour, refreshKey]);

  // 3. Fetch live Open-Meteo ECMWF/GFS batch data for ALL 34 Vietnam provinces + East Sea wind grid
  useEffect(() => {
    let isCancelled = false;

    const params = new URLSearchParams({
      date: viewedDate,
      hour: viewedHour.toString()
    });

    fetch(`/api/weather/provinces-live?${params.toString()}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!isCancelled && data?.available && data?.provinces) {
          setProvincesLiveMap(data.provinces);
          setEastSeaWindGrid(Array.isArray(data.eastSeaWindGrid) ? data.eastSeaWindGrid : null);
        } else if (!isCancelled && !data?.available) {
          setProvincesLiveMap(null);
          setEastSeaWindGrid(null);
        }
      })
      .catch(() => {
        // Keep graceful state
      });

    return () => {
      isCancelled = true;
    };
  }, [viewedDate, viewedHour, refreshKey]);

  // Triggered when the user clicks "Xem" (View Forecast)
  const handleViewForecast = () => {
    setViewedProvince(draftProvince);
    setViewedDate(draftDate);
    setViewedHour(draftHour);
    setActiveTab('forecast');
  };

  // Quick hour click inside the 24h strip updates both draft & viewed hour immediately
  const handleQuickSelectHour = (h: number) => {
    setDraftHour(h);
    setViewedHour(h);
  };

  // Jump to current local date & hour
  const handleResetToNow = () => {
    const now = getVietnamClock();
    setDraftDate(now.dateStr);
    setDraftHour(now.hour);
    setViewedDate(now.dateStr);
    setViewedHour(now.hour);
    setRefreshKey((key) => key + 1);
    setActiveTab('forecast');
  };

  // Select a province directly from map/storm panel
  const handleSelectProvince34 = (prov: Province34) => {
    setDraftProvince(prov);
    setViewedProvince(prov);
  };

  // Sync province when user picks a station on the SVG Map or Stations Matrix
  const handleSelectStationFromMapOrGrid = (st: StationForecast) => {
    const matchingProv = VIETNAM_34_PROVINCES.find(
      (p) =>
        st.id.toLowerCase() === p.id.toLowerCase() ||
        st.province.toLowerCase().includes(p.shortName.toLowerCase()) ||
        p.shortName.toLowerCase().includes(st.name.toLowerCase())
    );
    if (matchingProv) {
      setDraftProvince(matchingProv);
      setViewedProvince(matchingProv);
    }
  };

  const handleSelectProvinceIdFromMap = (provinceId: string) => {
    const legacyAlias: Record<string, string> = {
      thuathienhue: 'hue',
      kiengiang: 'angiang',
      condao: 'hochiminh'
    };
    const mappedId = legacyAlias[provinceId] || provinceId;
    const prov = findProvince34ById(mappedId);
    setDraftProvince(prov);
    setViewedProvince(prov);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Primary Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lang={lang}
        onToggleLang={() => setLang(lang === 'vi' ? 'en' : 'vi')}
        onResetToNow={handleResetToNow}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenReader={() => { void recordActivity('reader_open'); setIsReaderOpen(true); }}
        onOpenAdmin={() => setIsAdminOpen(true)}
        currentUserEmail={currentUserEmail}
        onLogout={handleLogout}
      />

      {/* Main Workspace */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <LocationHero province={viewedProvince} activeTab={activeTab} lang={lang} />
        {/* Query Bar: Exact 34 Provinces/Cities + Day/Month/Year + Hour + "Xem" Button */}
        <ForecastQueryBar
          draftProvince={draftProvince}
          draftDate={draftDate}
          draftHour={draftHour}
          hasPendingChanges={hasPendingChanges}
          onChangeProvince={setDraftProvince}
          onChangeDate={setDraftDate}
          onChangeHour={setDraftHour}
          onViewForecast={handleViewForecast}
          lang={lang}
        />

        {/* Tab 1: Exact Forecast, Hazard Watch, Smart Q&A & Local Utilities */}
        {activeTab === 'forecast' && (
          <div className="space-y-6 animate-fade-in">
            <HazardEarlyWarningPanel lang={lang} />
            <WeatherDetailDashboard
              forecast={effectiveForecast}
              station={selectedStation}
              province={viewedProvince}
              dateStr={viewedDate}
              hour={viewedHour}
              liveTelemetry={activeHourLiveTelemetry}
              onQuickSelectHour={handleQuickSelectHour}
              onSelectProvince={handleSelectProvince34}
              lang={lang}
            />
          </div>
        )}

        {/* Tab 2: Live Windy-Style Free Map + 34-Province Graphic Switcher */}
        {activeTab === 'map' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMapMode('live')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mapMode === 'live' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'vi' ? 'Bản đồ vệ tinh, địa hình & radar (NASA GIBS / ECMWF)' : 'Satellite, Terrain & Radar Map (NASA GIBS / ECMWF)'}
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('graphic')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mapMode === 'graphic' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'vi' ? 'Đồ họa 34 Tỉnh/Thành (5 chế độ xem)' : '34-Province Graphic (5 view modes)'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8">
                {mapMode === 'live' ? (
                  <LiveWindyWeatherMap
                    forecast={effectiveForecast}
                    selectedProvince={viewedProvince}
                    dateStr={viewedDate}
                    provincesLive={provincesLiveMap}
                    eastSeaWindGrid={eastSeaWindGrid}
                    onSelectProvince={handleSelectProvince34}
                    lang={lang}
                  />
                ) : (
                  <InteractiveWeatherMap
                    forecast={effectiveForecast}
                    selectedStation={selectedStation}
                    onSelectStation={handleSelectStationFromMapOrGrid}
                    selectedProvinceId={viewedProvince.id}
                    onSelectProvinceId={handleSelectProvinceIdFromMap}
                    lang={lang}
                  />
                )}
              </div>

              <div className="lg:col-span-4 space-y-4">
                <HazardEarlyWarningPanel lang={lang} variant="compact" />
                {selectedStation && <StationInspector station={selectedStation} lang={lang} />}
                <button
                  type="button"
                  onClick={() => setActiveTab('forecast')}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {lang === 'vi'
                    ? `Xem chi tiết gió, AQI & cẩm nang địa phương ${viewedProvince.name}`
                    : `View full forecast, AQI & local guide for ${viewedProvince.nameEn}`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: All 34 Provinces Live Observation Grid */}
        {activeTab === 'stations' && (
          <div className="space-y-6 animate-fade-in">
            <RegionalGrid
              stations={effectiveForecast.stations}
              selectedStationId={selectedStation?.id}
              onSelectStation={(st) => {
                handleSelectStationFromMapOrGrid(st);
              }}
              lang={lang}
            />
            {selectedStation && <StationInspector station={selectedStation} lang={lang} />}
          </div>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-100 bg-slate-50/70 py-5 px-4 sm:px-6 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-semibold text-slate-700">
              GoodEather v5.0 · {lang === 'vi' ? 'Tra cứu thời tiết 34 Tỉnh/TP (Open-Meteo ECMWF/GFS/CAMS)' : 'Vietnam weather lookup for 34 provinces (Open-Meteo ECMWF/GFS/CAMS)'}
            </p>
            <p className="text-[11px] text-slate-500">
              {lang === 'vi'
                ? '34 Tỉnh, Thành phố sau sáp nhập · Tác giả: Roger Chen (tranthanh071990qt@gmail.com)'
                : '34 Post-Merger Provinces & Cities · Created by Roger Chen (tranthanh071990qt@gmail.com)'}
            </p>
          </div>
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            {lang === 'vi'
              ? 'Lưu ý: GoodEather là công cụ tra cứu và tổng hợp liên kết, không phải dịch vụ dự báo/cảnh báo thiên tai. Số liệu hiển thị là thông tin tham khảo từ mô hình Open-Meteo và không phải dự báo chính thức của cơ quan khí tượng. Để xem dự báo trực quan, hãy mở Windy. Các chỉ số mưa, ngập, sạt lở chỉ là tham khảo từ mô hình, không phải cấp độ rủi ro thiên tai chính thức.'
              : 'Notice: GoodEather is a lookup and link directory, not a forecasting or disaster-warning service. Values shown are reference information from Open-Meteo models, not official forecasts from any meteorological agency. For a visual forecast, open Windy. Rain, flood and landslide indicators are model references, not official disaster risk levels.'}
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px]">
            <a className="font-semibold text-blue-700 hover:underline" href="https://www.windy.com/" target="_blank" rel="noopener noreferrer">Windy (weather map)</a>
            <a className="font-semibold text-blue-700 hover:underline" href="https://www.gdacs.org/" target="_blank" rel="noopener noreferrer">GDACS</a>
            <a className="font-semibold text-blue-700 hover:underline" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>
          </p>
        </div>
      </footer>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} lang={lang} onAuthenticated={() => setIsAuthOpen(false)} />
      <AIReaderModal isOpen={isReaderOpen} onClose={() => setIsReaderOpen(false)} lang={lang} />
      <AdminDashboard isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} lang={lang} onLogin={() => { setIsAdminOpen(false); setIsAuthOpen(true); }} onLogout={handleLogout} />

      {/* Offline Indicator */}
      <OfflineIndicator
        isOfflineMode={isOfflineMode}
        lastSyncFormatted={lastSyncFormatted}
        onRetrySync={() => {
          setViewedDate((d) => d);
        }}
        lang={lang}
      />
    </div>
  );
}
