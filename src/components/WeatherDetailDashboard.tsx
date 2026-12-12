import React, { useState, useMemo, useEffect } from 'react';
import {
  Thermometer,
  Wind,
  CloudRain,
  Cloud,
  CloudLightning,
  Waves,
  Gauge,
  Navigation,
  Car,
  Compass,
  ShoppingBag,
  Utensils,
  Hotel,
  MapPin,
  Sun,
  Star,
  Clock,
  ExternalLink,
  Radio,
  Sparkles,
  Trophy,
  Landmark
} from 'lucide-react';
import { DayForecast, StationForecast, Language } from '../types';
import { Province34 } from '../data/provinces34';
import {
  computeHourlyDetailedWeather,
  mergeLiveTelemetryIntoHourly,
  computeRoadTrafficForHour,
  getProvinceProfile,
  LiveTelemetryPayload
} from '../data/localUtilitiesData';
import { getProvinceTravelExtension } from '../data/travelAndTransportData';
import { calculateLunarDate, getHolidaysForDate } from '../data/lunarAndHolidays';
import { RouteDistance } from './RouteDistance';
import { LunarHoroscopePanel } from './LunarHoroscopePanel';
import { OfficialSourcesPanel } from './OfficialSourcesPanel';
import { SmartWeatherAssistant } from './SmartWeatherAssistant';
import { TravelAndTransportHub } from './TravelAndTransportHub';

interface WeatherDetailDashboardProps {
  forecast: DayForecast;
  station: StationForecast;
  province: Province34;
  dateStr: string;
  hour: number;
  liveTelemetry: LiveTelemetryPayload | null;
  onQuickSelectHour: (hour: number) => void;
  onSelectProvince: (prov: Province34) => void;
  lang: Language;
}

type GuideFilter = 'all' | 'tourism' | 'landmarks' | 'entertainment' | 'sports' | 'shopping' | 'dining' | 'hotels';

function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const WeatherDetailDashboard: React.FC<WeatherDetailDashboardProps> = ({
  station,
  province,
  dateStr,
  hour,
  liveTelemetry,
  onQuickSelectHour,
  onSelectProvince,
  lang
}) => {
  const isEn = lang === 'en';
  const [guideFilter, setGuideFilter] = useState<GuideFilter>('all');
  const [liveAqi, setLiveAqi] = useState<any>(null);
  const [aqiLoading, setAqiLoading] = useState(false);
  const [aqiError, setAqiError] = useState('');
  const syncAirQuality = async () => {
    setAqiLoading(true); setAqiError(''); setLiveAqi(null);
    try {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${province.lat}&longitude=${province.lng}&current=pm10,pm2_5,us_aqi,european_aqi&timezone=Asia%2FHo_Chi_Minh`;
      const response = await fetch(url, { cache: 'no-store' }); if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json(); if (!data.current) throw new Error('No current model values');
      setLiveAqi({ ...data.current, fetchedAt: new Date().toISOString() });
    } catch (e: any) { setAqiError(e?.message || 'Không tải được dữ liệu chất lượng không khí.'); }
    finally { setAqiLoading(false); }
  };
  useEffect(() => { void syncAirQuality(); }, [province.id]);

  const weather = useMemo(() => {
    const base = computeHourlyDetailedWeather(
      station,
      province.id,
      province.name,
      province.nameEn,
      province.elevationM,
      dateStr,
      hour
    );
    return mergeLiveTelemetryIntoHourly(base, liveTelemetry);
  }, [station, province.id, province.name, province.nameEn, province.elevationM, dateStr, hour, liveTelemetry]);

  const roads = useMemo(() => {
    return computeRoadTrafficForHour(
      province.id,
      province.name,
      province.nameEn,
      dateStr,
      hour,
      weather.rainMm
    );
  }, [province.id, province.name, province.nameEn, dateStr, hour, weather.rainMm]);

  const profile = useMemo(() => {
    return getProvinceProfile(province.id, province.name, province.nameEn);
  }, [province.id, province.name, province.nameEn]);

  const travelExt = useMemo(() => {
    return getProvinceTravelExtension(province.id, province.name, province.nameEn);
  }, [province.id, province.name, province.nameEn]);

  const lunarInfo = useMemo(() => calculateLunarDate(dateStr), [dateStr]);
  const lunarHoliday = useMemo(() => getHolidaysForDate(dateStr)[0], [dateStr]);

  // 24-hour quick timeline strip for the same province & date
  const hourlyStrip = useMemo(() => {
    const liveTemps = liveTelemetry?.available ? liveTelemetry.hourly24?.temps : undefined;
    const liveRains = liveTelemetry?.available ? liveTelemetry.hourly24?.rains : undefined;

    return Array.from({ length: 24 }, (_, h) => {
      const item = computeHourlyDetailedWeather(
        station,
        province.id,
        province.name,
        province.nameEn,
        province.elevationM,
        dateStr,
        h
      );
      const t = typeof liveTemps?.[h] === 'number' ? Math.round(liveTemps[h] * 10) / 10 : item.tempC;
      const r = typeof liveRains?.[h] === 'number' ? Math.round(liveRains[h] * 10) / 10 : item.rainMm;
      return {
        hour: h,
        label: `${h.toString().padStart(2, '0')}:00`,
        tempC: t,
        rainMm: r
      };
    });
  }, [station, province.id, province.name, province.nameEn, province.elevationM, dateStr, liveTelemetry]);

  const [y, m, d] = dateStr.split('-');
  const displayDate = `${d}/${m}/${y}`;

  const getAqiTone = (cat: typeof weather.aqiCategory) => {
    switch (cat) {
      case 'good':
        return { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', bar: 'bg-emerald-600' };
      case 'moderate':
        return { text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', bar: 'bg-amber-500' };
      case 'unhealthy_sensitive':
        return { text: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', bar: 'bg-orange-600' };
      default:
        return { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', bar: 'bg-rose-600' };
    }
  };

  const getLightningTone = (lvl: typeof weather.lightningLevel) => {
    switch (lvl) {
      case 'high':
        return { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200' };
      case 'moderate':
        return { text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' };
      case 'low':
        return { text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' };
      default:
        return { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' };
    }
  };

  const getTrafficTone = (status: 'clear' | 'moderate' | 'busy' | 'congested') => {
    switch (status) {
      case 'clear':
        return { text: 'text-emerald-700', bar: 'bg-emerald-600' };
      case 'moderate':
        return { text: 'text-blue-700', bar: 'bg-blue-600' };
      case 'busy':
        return { text: 'text-amber-700', bar: 'bg-amber-500' };
      case 'congested':
        return { text: 'text-rose-700', bar: 'bg-rose-600' };
    }
  };

  const aqiTone = getAqiTone(weather.aqiCategory);
  const lightningTone = getLightningTone(weather.lightningLevel);
  const isRainingAtHour = weather.rainMm >= 1.5;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Primary Forecast Summary Header (Focal Anchor) */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 font-medium">
              <span className="font-bold text-blue-700">{isEn ? province.nameEn : province.name}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? province.regionLabelEn : province.regionLabelVi}</span>
              <span aria-hidden="true">·</span>
              <a
                href={buildGoogleMapsSearchUrl(`${province.name}, Việt Nam`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-700 hover:underline font-semibold"
              >
                <span>Google Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight text-balance">
              {isEn ? weather.conditionEn : weather.conditionVi}
            </h2>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-medium tabular-nums">
              <span>{isEn ? `Date: ${displayDate}` : `Ngày ${displayDate}`}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? `Hour: ${weather.hourLabel}` : `Khung giờ ${weather.hourLabel}`}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? lunarInfo.lunarFormattedEn : lunarInfo.lunarFormattedVi}</span>
              {lunarHoliday && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-rose-700">
                    {isEn ? lunarHoliday.nameEn : lunarHoliday.name}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <Radio className="h-3 w-3 text-blue-600" />
                <span>
                  {weather.dataSource === 'live_nwp'
                    ? (weather.sourceProvider || (isEn ? 'Live ECMWF/GFS/CAMS via Open-Meteo' : 'Dữ liệu Live ECMWF/GFS/CAMS qua Open-Meteo'))
                    : (isEn ? 'Seasonal Model Projection (Outside 16-day Live NWP Window)' : 'Dự báo Xu hướng Khí hậu S2S (Ngoài cửa sổ 16 ngày Live)')}
                  {liveTelemetry?.fetchedAt ? ` · ${isEn ? 'updated' : 'cập nhật'} ${new Date(liveTelemetry.fetchedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })}` : ''}
                </span>
              </span>
            </div>
          </div>

          {/* Primary Temperature Readout */}
          <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-8">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {isEn ? `Temp at ${weather.hourLabel}` : `Nhiệt độ lúc ${weather.hourLabel}`}
              </p>
              <p className="text-4xl sm:text-5xl font-extrabold text-slate-950 font-mono tabular-nums tracking-tight mt-0.5">
                {weather.tempC}°C
              </p>
            </div>
            <div className="space-y-1 text-xs text-slate-700 font-medium tabular-nums">
              <p>
                {isEn ? 'Feels like:' : 'Cảm giác như:'}{' '}
                <strong className="text-slate-950 font-mono">{weather.feelsLikeC}°C</strong>
              </p>
              <p>
                {isEn ? 'Day range:' : 'Trong ngày:'}{' '}
                <strong className="text-slate-950 font-mono">
                  {liveTelemetry?.available && liveTelemetry.daily
                    ? `${liveTelemetry.daily.tempMin}° – ${liveTelemetry.daily.tempMax}°C`
                    : `${station.tempMin}° – ${station.tempMax}°C`}
                </strong>
              </p>
              <p>
                {isEn ? 'Humidity:' : 'Độ ẩm:'}{' '}
                <strong className="text-blue-700 font-mono">{weather.humidity}%</strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Comprehensive Meteorological & Environmental Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-950">
            {isEn ? 'Atmospheric, Marine & Air Quality Parameters' : 'Thông Số Khí Tượng, Sóng Biển & Chất Lượng Không Khí'}
          </h3>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {weather.hourLabel} · {displayDate}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Wind, Direction & Beaufort Level */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Wind className="h-4 w-4 text-blue-600" />
                <span>{isEn ? 'Wind, Direction & Force' : 'Gió, Hướng Gió & Cấp Độ Gió'}</span>
              </div>
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50"
                title={`${weather.windDirection} (${weather.windAzimuthDeg}°)`}
              >
                <Navigation
                  className="h-4 w-4 text-blue-600 transition-transform duration-300"
                  style={{ transform: `rotate(${weather.windAzimuthDeg}deg)` }}
                />
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-2xl font-extrabold text-slate-950 font-mono">{weather.windSpeedKmh} km/h</span>
              <span className="text-xs text-slate-500 font-mono">({weather.windSpeedMs} m/s)</span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Beaufort Scale:' : 'Cấp độ gió:'}</span>
                <strong className="text-blue-700 font-bold">{isEn ? weather.beaufortLabelEn : weather.beaufortLabelVi}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Wind Direction:' : 'Hướng gió:'}</span>
                <strong className="text-slate-900">{weather.windDirection} ({weather.windAzimuthDeg}°)</strong>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-slate-500">{isEn ? 'Wind Gusts:' : 'Gió giật mạnh:'}</span>
                <strong className="text-slate-900 font-mono">{weather.windGustKmh} km/h</strong>
              </div>
            </div>
          </div>

          {/* Card 2: Rainfall & Temperature Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CloudRain className="h-4 w-4 text-blue-600" />
                <span>{isEn ? 'Rainfall & Moisture' : 'Lượng Mưa & Độ Ẩm'}</span>
              </div>
              <Thermometer className="h-4 w-4 text-rose-600" />
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-2xl font-extrabold text-blue-700 font-mono">{weather.rainMm} mm/h</span>
              <span className="text-xs font-semibold text-slate-600">
                {isEn ? weather.rainIntensityEn : weather.rainIntensityVi}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Rain Probability:' : 'Xác suất mưa lúc này:'}</span>
                <strong className="text-slate-900 font-mono">{weather.rainProb}%</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? '24h Accumulated Rain:' : 'Tổng lượng mưa 24h:'}</span>
                <strong className="text-slate-900 font-mono">
                  {liveTelemetry?.available && liveTelemetry.daily
                    ? `${liveTelemetry.daily.rainSum} mm`
                    : `${station.rainMm24h} mm`}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Dew Point / Pressure:' : 'Điểm sương / Khí áp:'}</span>
                <strong className="text-slate-900 font-mono">{weather.dewPointC}°C · {weather.pressureHpa} hPa</strong>
              </div>
            </div>
          </div>

          {/* Card 3: Clouds, Visibility & UV */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Cloud className="h-4 w-4 text-slate-600" />
                <span>{isEn ? 'Cloud Cover & Visibility' : 'Thông Tin Mây & Tầm Nhìn'}</span>
              </div>
              <Sun className="h-4 w-4 text-amber-500" />
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-2xl font-extrabold text-slate-950 font-mono">{weather.cloudCoverPercent}%</span>
              <span className="text-xs text-slate-500">
                {isEn ? 'Cloud coverage' : 'Độ che phủ mây'}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">{isEn ? 'Cloud Type:' : 'Loại mây:'}</span>
                <strong className="text-slate-900 text-right">{isEn ? weather.cloudTypeEn : weather.cloudTypeVi}</strong>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-slate-500">{isEn ? 'Cloud Base / Visibility:' : 'Độ cao đáy mây / Tầm nhìn:'}</span>
                <strong className="text-slate-900 font-mono">{weather.cloudBaseM}m · {weather.visibilityKm} km</strong>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-slate-500">{isEn ? 'UV Index:' : 'Chỉ số tia UV:'}</span>
                <strong className="text-amber-700 font-mono font-bold">{weather.uvIndex} / 11+</strong>
              </div>
            </div>
          </div>

          {/* Card 4: Thunderstorm & Lightning */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CloudLightning className="h-4 w-4 text-amber-600" />
                <span>{isEn ? 'Thunderstorms & Lightning' : 'Thông Tin Giông Sét'}</span>
              </div>
              <span className={`text-xs font-bold ${lightningTone.text} tabular-nums font-mono`}>
                {weather.lightningProb}%
              </span>
            </div>

            <div className={`rounded-xl border px-3 py-2 text-xs font-bold ${lightningTone.bg} ${lightningTone.border} ${lightningTone.text}`}>
              {isEn ? weather.lightningLabelEn : weather.lightningLabelVi}
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Lightning Probability:' : 'Xác suất giông sét:'}</span>
                <strong className="text-slate-900 font-mono">{weather.lightningProb}%</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Convective Energy (CAPE):' : 'Năng lượng đối lưu CAPE:'}</span>
                <strong className="text-slate-900 font-mono">{weather.capeJkg} J/kg</strong>
              </div>
              <p className="text-[11px] text-slate-600 pt-1">
                {weather.lightningLevel === 'high'
                  ? (isEn ? 'Avoid open fields, tall trees, and rooftops during this hour.' : 'Hạn chế ra khu vực trống trải, dưới cây cao hoặc gần cột thu lôi.')
                  : (isEn ? 'Normal outdoor lightning safety applies.' : 'An toàn sét ở mức kiểm soát bình thường.')}
              </p>
            </div>
          </div>

          {/* Card 5: Sea Wave Scale */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Waves className="h-4 w-4 text-blue-600" />
                <span>{isEn ? 'Sea Wave Level (Douglas Scale)' : 'Sóng Biển & Hải Văn'}</span>
              </div>
              <span className="text-xs font-bold text-blue-700 font-mono tabular-nums">
                {isEn ? `Level ${weather.waveLevel}` : `Cấp ${weather.waveLevel}`}
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-2xl font-extrabold text-slate-950 font-mono">
                {isEn ? `Wave Level ${weather.waveLevel}` : `Sóng cấp ${weather.waveLevel}`}
              </span>
              <span className="text-xs font-semibold text-blue-700 font-mono">{weather.waveHeightM}</span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">{isEn ? 'Sea Area:' : 'Vùng biển:'}</span>
                <strong className="text-slate-900 text-right">{isEn ? province.seaAreaEn : province.seaAreaVi}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isEn ? 'Sea State:' : 'Trạng thái biển:'}</span>
                <strong className="text-slate-900">{isEn ? weather.seaStateEn : weather.seaStateVi}</strong>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-slate-500">{isEn ? 'Wave Period:' : 'Chu kỳ sóng:'}</span>
                <strong className="text-slate-900 font-mono">{weather.wavePeriodSec}s</strong>
              </div>
            </div>
          </div>

          {/* Card 6: Air Quality Index (AQI) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Gauge className="h-4 w-4 text-emerald-600" />
                <span>{isEn ? 'Air Quality (AQI)' : 'Chất Lượng Không Khí (AQI)'}</span>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${aqiTone.bg} ${aqiTone.border} ${aqiTone.text}`}>
                {isEn ? weather.aqiLabelEn : weather.aqiLabelVi}
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className={`text-2xl font-extrabold font-mono ${aqiTone.text}`}>AQI {weather.aqi}</span>
              <span className="text-xs text-slate-500 font-mono">PM2.5: {weather.pm25} µg/m³</span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${aqiTone.bar} transition-all duration-300`}
                style={{ width: `${Math.min(100, Math.round((weather.aqi / 200) * 100))}%` }}
              />
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-2.5 tabular-nums">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">PM10: <strong className="text-slate-900 font-mono">{weather.pm10}</strong></span>
                <span className="text-slate-500">O₃: <strong className="text-slate-900 font-mono">{weather.o3}</strong></span>
                <span className="text-slate-500">NO₂: <strong className="text-slate-900 font-mono">{weather.no2}</strong></span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isEn ? weather.aqiAdviceEn : weather.aqiAdviceVi}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive 24-Hour Comparison Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-950">
              {isEn ? `24-Hour Temperature & Rain Trend (${displayDate})` : `Diễn Biến Nhiệt Độ & Mưa Theo Từng Giờ (${displayDate})`}
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            {isEn ? 'Click any hour to inspect exact telemetry' : 'Nhấp vào mốc giờ bất kỳ để xem thông số giờ đó'}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {hourlyStrip.map((h) => {
            const active = h.hour === hour;
            return (
              <button
                key={h.hour}
                type="button"
                onClick={() => onQuickSelectHour(h.hour)}
                className={`shrink-0 w-16 rounded-xl border px-2 py-2.5 text-center transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <p className="text-[11px] font-mono text-slate-500 font-semibold">{h.label}</p>
                <p className="text-sm font-extrabold font-mono mt-1">{h.tempC}°</p>
                <p className="text-[10px] font-mono text-blue-700 font-semibold mt-0.5">
                  {h.rainMm > 0 ? `${h.rainMm}mm` : '0mm'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Weather reference links (no self-generated disaster warnings) */}
      <OfficialSourcesPanel province={province} lang={lang} />

      {/* 5. Intelligent Future & Real-Time Q&A Assistant */}
      <SmartWeatherAssistant
        province={province}
        dateStr={dateStr}
        hour={hour}
        weather={weather}
        lang={lang}
      />

      <section className="rounded-2xl border border-cyan-200 bg-cyan-50/60 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold text-slate-900">{isEn ? `Air quality model — ${province.nameEn}` : `Chất lượng không khí — ${province.name}`}</h3><p className="text-xs text-slate-600">{isEn ? 'CAMS / Open-Meteo model nowcast, not a certified local sensor reading.' : 'Giá trị mô hình CAMS / Open-Meteo hiện thời, không phải số đo trực tiếp từ trạm cảm biến tại địa phương.'}</p></div><button onClick={() => void syncAirQuality()} disabled={aqiLoading} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300 bg-white px-3 py-2 text-xs font-bold text-cyan-900 disabled:opacity-60"><Radio className={aqiLoading ? 'animate-pulse' : ''} size={14}/>{aqiLoading ? (isEn?'Updating…':'Đang cập nhật…') : (isEn?'Update latest model':'Cập nhật dữ liệu mới')}</button></div>
        {liveAqi ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[{label:'US AQI',value:liveAqi.us_aqi},{label:'European AQI',value:liveAqi.european_aqi},{label:'PM2.5',value:liveAqi.pm2_5,unit:'µg/m³'},{label:'PM10',value:liveAqi.pm10,unit:'µg/m³'}].map((x:any)=><div key={x.label} className="rounded-xl border border-cyan-100 bg-white p-3"><p className="text-[11px] text-slate-500">{x.label}</p><p className="mt-1 text-xl font-black text-slate-900">{Number.isFinite(x.value)?Math.round(x.value*10)/10:'—'} <span className="text-[10px] font-semibold">{x.unit||''}</span></p></div>)}</div> : <p className="text-xs text-slate-600">{aqiError || (isEn?'Waiting for model update…':'Đang chờ cập nhật mô hình…')}</p>}
        {liveAqi && <p className="text-[10px] text-slate-500">{isEn?'Model time':'Thời điểm mô hình'}: {liveAqi.time || '—'} · {isEn?'Fetched':'Lấy dữ liệu'}: {new Date(liveAqi.fetchedAt).toLocaleString('vi-VN')} · <a className="underline" href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">Open-Meteo / CAMS</a></p>}
      </section>

      <LunarHoroscopePanel lang={lang} selectedDate={dateStr} />

      {/* 6. Real-Time / Hour-Specific Road Traffic Density */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Car className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="text-base font-bold text-slate-950">
                {isEn
                  ? `Real-Time Road Traffic Density — ${province.nameEn}`
                  : `Mật Độ Giao Thông Các Tuyến Đường Trọng Điểm — ${province.name}`}
              </h3>
              <p className="text-xs text-slate-500">
                {isEn
                  ? `Heuristic estimate for ${weather.hourLabel}; not a live traffic sensor feed`
                  : `Ước lượng theo khung giờ và thời tiết lúc ${weather.hourLabel}; chưa phải dữ liệu ùn tắc trực tiếp từ cảm biến`}
              </p>
            </div>
          </div>
          <a
            href={`https://www.google.com/maps/@${province.lat},${province.lng},12z/data=!5m1!1e1`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline shrink-0"
          >
            <span>{isEn ? 'Open Google Maps live traffic' : 'Mở Google Maps – giao thông trực tiếp'}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">{isEn ? 'Traffic density, congestion percentage and average speed below are estimates generated from time/weather heuristics. They are not live Google Maps traffic measurements. Use the Google Maps link above for the current traffic layer.' : 'Mật độ, tỷ lệ ùn tắc và tốc độ trung bình bên dưới chỉ là ƯỚC LƯỢNG theo khung giờ/thời tiết, không phải số đo giao thông trực tiếp từ Google Maps. Nhấn liên kết phía trên để xem lớp giao thông hiện tại trên Google Maps.'}</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                <th className="py-2.5 pr-4">{isEn ? 'Road / Corridor' : 'Tuyến Đường'}</th>
                <th className="py-2.5 px-3">{isEn ? 'Segment' : 'Đoạn / Khu Vực'}</th>
                <th className="py-2.5 px-3 w-40">{isEn ? 'Density' : 'Mật Độ'}</th>
                <th className="py-2.5 px-3 text-right">{isEn ? 'Avg Speed' : 'Tốc Độ TB'}</th>
                <th className="py-2.5 pl-3 text-right">{isEn ? 'Status' : 'Tình Trạng'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roads.map((road) => {
                const tone = getTrafficTone(road.status);
                return (
                  <tr key={road.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-4">
                      <a
                        href={buildGoogleMapsSearchUrl(`${road.roadName}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{road.roadName}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </a>
                      <p className="text-[11px] text-slate-500 mt-0.5">{isEn ? road.noteEn : road.noteVi}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-700 font-medium">
                      {isEn ? road.segmentEn : road.segment}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2 tabular-nums">
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${tone.bar}`}
                            style={{ width: `${road.congestionPercent}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-slate-800 w-9 text-right">
                          {road.congestionPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {road.avgSpeedKmh} km/h
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <span className={`font-bold ${tone.text}`}>
                        {isEn ? road.statusLabelEn : road.statusLabelVi}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 7. Local City Guide: Tourism, Landmarks, Entertainment, Sports, Shopping, Dining & Hotels */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-950">
              {isEn
                ? `Local Recommendations: Attractions, Entertainment, Sports, Dining & Hotels — ${province.nameEn}`
                : `Gợi Ý Du Lịch, Danh Lam Thắng Cảnh, Vui Chơi, Thể Thao, Mua Sắm, Ăn Uống & Khách Sạn — ${province.name}`}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {isRainingAtHour
                ? (isEn
                    ? `Rain expected around ${weather.hourLabel} (${weather.rainMm}mm/h) — indoor museums, covered sports centers, shopping malls, and cozy dining spots are ideal.`
                    : `Khung giờ ${weather.hourLabel} có mưa (${weather.rainMm}mm/h) — ưu tiên bảo tàng, khu vui chơi/thể thao trong nhà, mua sắm hoặc thưởng thức ẩm thực ấm nóng.`)
                : (isEn
                    ? `Favorable weather at ${weather.hourLabel} (${weather.tempC}°C) — great for scenic landmarks, outdoor entertainment, sports, and local dining.`
                    : `Thời tiết lúc ${weather.hourLabel} thuận lợi (${weather.tempC}°C) — rất thích hợp tham quan danh lam thắng cảnh, vui chơi giải trí, thể thao ngoài trời và ẩm thực.`)}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto scrollbar-none">
            {(
              [
                { id: 'all', labelVi: 'Tất cả', labelEn: 'All' },
                { id: 'landmarks', labelVi: 'Danh lam thắng cảnh', labelEn: 'Landmarks' },
                { id: 'entertainment', labelVi: 'Chỗ vui chơi', labelEn: 'Entertainment' },
                { id: 'sports', labelVi: 'Thể thao', labelEn: 'Sports' },
                { id: 'tourism', labelVi: 'Điểm du lịch', labelEn: 'Tourism' },
                { id: 'shopping', labelVi: 'Mua sắm lưu niệm', labelEn: 'Souvenirs' },
                { id: 'dining', labelVi: 'Ăn uống', labelEn: 'Dining' },
                { id: 'hotels', labelVi: 'Khách sạn', labelEn: 'Hotels' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGuideFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  guideFilter === tab.id
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isEn ? tab.labelEn : tab.labelVi}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 7.0 Scenic Landmarks */}
          {(guideFilter === 'all' || guideFilter === 'landmarks') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Landmark className="h-4 w-4 text-teal-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Scenic Wonders & Cultural Landmarks' : 'Danh Lam Thắng Cảnh Nổi Bật'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {travelExt.landmarks.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${item.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{isEn ? item.nameEn : item.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="text-[10px] text-slate-500">{isEn ? 'Road distance not verified' : 'Khoảng cách đường bộ chưa xác minh'}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? item.descriptionEn : item.descriptionVi}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {item.area} · {item.type === 'indoor' ? (isEn ? 'Indoor' : 'Trong nhà') : (isEn ? 'Outdoor' : 'Ngoài trời')} · {isEn ? item.bestTimeEn : item.bestTimeVi}
                    </p>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={item.name} area={`${item.area}, ${province.name}`} lang={lang} compact />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7.0b Entertainment & Recreation */}
          {(guideFilter === 'all' || guideFilter === 'entertainment') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Sparkles className="h-4 w-4 text-pink-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Entertainment, Parks & Nightlife' : 'Chỗ Vui Chơi & Giải Trí'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {travelExt.entertainment.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${item.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{isEn ? item.nameEn : item.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="text-[11px] font-semibold text-pink-700 shrink-0">
                        {item.type === 'indoor' ? (isEn ? 'Indoor' : 'Trong nhà') : (isEn ? 'Outdoor' : 'Ngoài trời')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? item.descriptionEn : item.descriptionVi}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {item.area} · {isEn ? item.bestTimeEn : item.bestTimeVi}
                    </p>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={item.name} area={`${item.area}, ${province.name}`} lang={lang} compact />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7.0c Sports & Active Venues */}
          {(guideFilter === 'all' || guideFilter === 'sports') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Trophy className="h-4 w-4 text-emerald-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Sports Complexes, Golf & Outdoor Athletics' : 'Địa Điểm Thể Thao & Vận Động'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {travelExt.sports.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${item.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{isEn ? item.nameEn : item.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="text-[10px] text-slate-500">{isEn ? 'Road distance not verified' : 'Khoảng cách đường bộ chưa xác minh'}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? item.descriptionEn : item.descriptionVi}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {item.area} · {item.type === 'indoor' ? (isEn ? 'All-weather indoor' : 'Trong nhà') : (isEn ? 'Outdoor' : 'Ngoài trời')} · {isEn ? item.bestTimeEn : item.bestTimeVi}
                    </p>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={item.name} area={`${item.area}, ${province.name}`} lang={lang} compact />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7.1 Tourist Spots */}
          {(guideFilter === 'all' || guideFilter === 'tourism') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Compass className="h-4 w-4 text-blue-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Suggested Tourist Attractions' : 'Địa Điểm Du Lịch Gợi Ý'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {profile.touristSpots.map((spot, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${spot.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{isEn ? spot.nameEn : spot.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="text-[11px] font-semibold text-blue-700 shrink-0">
                        {spot.type === 'indoor'
                          ? (isEn ? 'Indoor-friendly' : 'Phù hợp cả ngày mưa')
                          : (isEn ? 'Outdoor' : 'Ngoài trời')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? spot.descriptionEn : spot.descriptionVi}
                    </p>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={spot.name} area={`${spot.area}, ${province.name}`} lang={lang} compact />
                    <p className="text-[11px] text-slate-500 font-medium">
                      {spot.area} · {isEn ? 'Best time:' : 'Thời điểm đẹp:'} {isEn ? spot.bestTimeEn : spot.bestTimeVi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7.2 Souvenir & Shopping */}
          {(guideFilter === 'all' || guideFilter === 'shopping') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <ShoppingBag className="h-4 w-4 text-purple-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Souvenir & Local Specialty Shops' : 'Shop Mua Sắm Đồ Lưu Niệm & Đặc Sản'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {profile.souvenirShops.map((shop, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${shop.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{shop.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0">{shop.hours}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? shop.specialtyEn : shop.specialtyVi}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{shop.address}</span>
                    </p>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={shop.name} area={`${shop.address}, ${province.name}`} lang={lang} compact />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7.3 Dining & Restaurants */}
          {(guideFilter === 'all' || guideFilter === 'dining') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Utensils className="h-4 w-4 text-amber-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Recommended Restaurants & Local Food' : 'Cửa Hàng Ăn Uống & Đặc Sản'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {profile.diningSpots.map((food, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${food.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{food.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="text-[11px] font-mono font-semibold text-emerald-700 shrink-0 tabular-nums">
                        {food.priceRange}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? food.dishEn : food.dishVi}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{food.address}</span>
                    </p>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={food.name} area={`${food.address}, ${province.name}`} lang={lang} compact />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7.4 Hotels & Accommodation */}
          {(guideFilter === 'all' || guideFilter === 'hotels') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Hotel className="h-4 w-4 text-indigo-600" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn ? 'Recommended Hotels & Resorts' : 'Khách Sạn & Lưu Trú Gợi Ý'}
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {profile.hotels.map((hotel, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(`${hotel.name}, ${province.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{hotel.name}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 shrink-0 tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        <span>{hotel.stars}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? hotel.highlightEn : hotel.highlightVi}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium pt-0.5">
                      <span>{hotel.area}</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">{hotel.priceRange}</span>
                    </div>
                    <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={hotel.name} area={`${hotel.area}, ${province.name}`} lang={lang} compact />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. Transit Distances (Airport, Train Station, Bus Terminal) + Real-Time Vietnam Airlines & Vietnam Railways Schedules */}
      <TravelAndTransportHub
        province={province}
        travelExt={travelExt}
        dateStr={dateStr}
        hour={hour}
        weather={weather}
        lang={lang}
      />
    </div>
  );
};
