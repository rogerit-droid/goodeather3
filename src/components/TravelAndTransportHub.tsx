import React, { useEffect, useState, useCallback } from 'react';
import {
  Plane,
  TrainFront,
  Bus,
  Navigation,
  ExternalLink,
  RefreshCw,
  Clock,
  Route,
  AlertTriangle,
  CheckCircle2,
  Search,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { Province34 } from '../data/provinces34';
import {
  ProvinceTravelExtension,
  VNA_SCHEDULES_BY_AIRPORT,
  VNR_SCHEDULES_BY_PROVINCE,
  getMainlineFallbackTrains,
  VnaFlightScheduleItem,
  VnrTrainScheduleItem
} from '../data/travelAndTransportData';
import { HourlyDetailedWeather } from '../data/localUtilitiesData';
import { Language } from '../types';
import { RouteDistance } from './RouteDistance';
import { getVietnamClock } from '../utils/vietnamTime';

interface TravelAndTransportHubProps {
  province: Province34;
  travelExt: ProvinceTravelExtension;
  dateStr: string;
  hour: number;
  weather: HourlyDetailedWeather;
  lang: Language;
}

interface LiveTransportMeta {
  vnDate: string;
  vnTime: string;
  vnMinutesOfDay: number;
  verifiedAt: string;
  portals: { vnaOnline: boolean; vnrOnline: boolean };
  flightWeatherRisk: 'normal' | 'caution';
  railWeatherRisk: 'normal' | 'caution';
}

interface VnaLiveLookupResult {
  found: boolean;
  flightIata?: string;
  flightIcao?: string;
  airline?: string;
  aircraft?: string;
  statusCode?: 'cancelled' | 'diverted' | 'delayed' | 'enroute' | 'arrived' | 'scheduled';
  cancelled?: boolean;
  diverted?: boolean;
  depDelayMinutes?: number | null;
  arrDelayMinutes?: number | null;
  origin?: {
    iata: string;
    icao: string;
    name: string;
    city: string;
    terminal: string | null;
    gate: string | null;
    weather: { tempC: number | null; windKmh: number | null; rainMm: number | null } | null;
  };
  destination?: {
    iata: string;
    icao: string;
    name: string;
    city: string;
    terminal: string | null;
    gate: string | null;
    weather: { tempC: number | null; windKmh: number | null; rainMm: number | null } | null;
  };
  times?: {
    depDate: string | null;
    depScheduled: string | null;
    depEstimated: string | null;
    depActual: string | null;
    takeoffScheduled: string | null;
    takeoffEstimated: string | null;
    takeoffActual: string | null;
    arrDate: string | null;
    arrScheduled: string | null;
    arrEstimated: string | null;
    arrActual: string | null;
    landingScheduled: string | null;
    landingEstimated: string | null;
    landingActual: string | null;
  };
  liveTelemetry?: {
    altitudeFeet: number | null;
    groundspeedKnots: number | null;
    headingDeg: number | null;
  } | null;
  recentLegs?: {
    originIata: string;
    destIata: string;
    date: string | null;
    depScheduled: string | null;
    depActualOrEst: string | null;
    arrScheduled: string | null;
    arrActualOrEst: string | null;
    delayMinutes: number | null;
    flightStatus: string;
  }[];
  provider?: string;
  officialTrackerUrl?: string;
  vietnamAirlinesStatusUrl?: string;
  errorVi?: string;
  errorEn?: string;
}

function formatDelayBadgeText(delayMin: number | null | undefined, isEn: boolean): { text: string; tone: 'delay' | 'early' | 'ontime' | 'unknown' } {
  if (typeof delayMin !== 'number') {
    return { text: isEn ? 'Scheduled' : 'Theo lịch trình', tone: 'unknown' };
  }
  if (delayMin >= 15) {
    return { text: isEn ? `Delayed ${delayMin}m` : `Chậm ${delayMin} phút`, tone: 'delay' };
  }
  if (delayMin > 0) {
    return { text: isEn ? `Slight +${delayMin}m (On time)` : `Đúng giờ (+${delayMin}p)`, tone: 'ontime' };
  }
  if (delayMin <= -5) {
    return { text: isEn ? `${Math.abs(delayMin)}m early` : `Sớm ${Math.abs(delayMin)} phút`, tone: 'early' };
  }
  return { text: isEn ? 'On time' : 'Đúng giờ', tone: 'ontime' };
}

function parseMinutes(hhmm: string): number | null {
  const m = hhmm.match(/^(\d{2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function getFlightLiveStatus(
  depTime: string,
  arrTime: string,
  vnMinutesOfDay: number,
  dateStr: string,
  vnDate: string,
  isEn: boolean
): { label: string; tone: 'active' | 'soon' | 'done' | 'scheduled' } {
  if (dateStr > vnDate) {
    return { label: isEn ? 'Scheduled' : 'Theo lịch bay', tone: 'scheduled' };
  }
  if (dateStr < vnDate) {
    return { label: isEn ? 'Completed' : 'Đã hạ cánh', tone: 'done' };
  }
  const depMin = parseMinutes(depTime);
  const arrMin = parseMinutes(arrTime);
  if (depMin === null || arrMin === null) {
    return { label: isEn ? 'On Schedule' : 'Đúng giờ', tone: 'scheduled' };
  }
  if (vnMinutesOfDay >= depMin && vnMinutesOfDay <= arrMin) {
    return { label: isEn ? 'In Flight (Live)' : 'Đang bay (Live)', tone: 'active' };
  }
  if (vnMinutesOfDay < depMin && depMin - vnMinutesOfDay <= 90) {
    return { label: isEn ? 'Boarding Soon' : 'Sắp cất cánh', tone: 'soon' };
  }
  if (vnMinutesOfDay > arrMin) {
    return { label: isEn ? 'Landed' : 'Đã hạ cánh', tone: 'done' };
  }
  return { label: isEn ? 'On Time' : 'Đúng giờ (Dự kiến)', tone: 'scheduled' };
}

function getTrainLiveStatus(
  arrTime: string,
  depTime: string,
  vnMinutesOfDay: number,
  dateStr: string,
  vnDate: string,
  isEn: boolean
): { label: string; tone: 'active' | 'soon' | 'done' | 'scheduled' } {
  if (dateStr > vnDate) {
    return { label: isEn ? 'Scheduled' : 'Theo giờ tàu', tone: 'scheduled' };
  }
  if (dateStr < vnDate) {
    return { label: isEn ? 'Departed / Completed' : 'Đã chạy qua ga', tone: 'done' };
  }
  const refMin = parseMinutes(depTime) ?? parseMinutes(arrTime);
  if (refMin === null) {
    return { label: isEn ? 'On Time' : 'Đúng giờ', tone: 'scheduled' };
  }
  const diff = refMin - vnMinutesOfDay;
  if (diff >= -20 && diff <= 15) {
    return { label: isEn ? 'At Station / Running' : 'Đang tại ga / Đang chạy', tone: 'active' };
  }
  if (diff > 15 && diff <= 90) {
    return { label: isEn ? 'Arriving Soon' : 'Sắp đến / Chuẩn bị chạy', tone: 'soon' };
  }
  if (diff < -20) {
    return { label: isEn ? 'Departed' : 'Đã rời ga', tone: 'done' };
  }
  return { label: isEn ? 'On Time' : 'Đúng giờ (VNR)', tone: 'scheduled' };
}

function formatTravelDuration(minutes: number, isEn: boolean): string {
  if (minutes < 60) {
    return isEn ? `${minutes} mins` : `${minutes} phút`;
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return isEn ? `${h}h ${m}m` : `${h} giờ ${m > 0 ? `${m} phút` : ''}`.trim();
}

export const TravelAndTransportHub: React.FC<TravelAndTransportHubProps> = ({
  province,
  travelExt,
  dateStr,
  hour,
  weather,
  lang
}) => {
  const isEn = lang === 'en';
  const [liveMeta, setLiveMeta] = useState<LiveTransportMeta | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [flightQuery, setFlightQuery] = useState('');
  const [isSearchingFlight, setIsSearchingFlight] = useState(false);
  const [flightResult, setFlightResult] = useState<VnaLiveLookupResult | null>(null);
  const [flightError, setFlightError] = useState<string | null>(null);

  const handleLookupFlight = useCallback(async (overrideCode?: string) => {
    const codeToSearch = (overrideCode ?? flightQuery).trim();
    if (!codeToSearch) return;
    if (overrideCode) setFlightQuery(overrideCode);
    setIsSearchingFlight(true);
    setFlightError(null);
    try {
      const res = await fetch(`/api/transport/vna-flight-status?flightNumber=${encodeURIComponent(codeToSearch)}`);
      const data: VnaLiveLookupResult = await res.json();
      if (!res.ok || !data.found) {
        setFlightResult(null);
        setFlightError(isEn ? (data.errorEn || 'Flight not found.') : (data.errorVi || 'Không tìm thấy thông tin chuyến bay.'));
      } else {
        setFlightResult(data);
      }
    } catch {
      setFlightError(isEn ? 'Unable to reach live flight tracking service.' : 'Không thể kết nối dịch vụ tra cứu chuyến bay.');
    } finally {
      setIsSearchingFlight(false);
    }
  }, [flightQuery, isEn]);

  const fetchLiveStatus = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const params = new URLSearchParams({
        provinceId: province.id,
        windKmh: String(weather.windSpeedKmh),
        rainMm: String(weather.rainMm)
      });
      const res = await fetch(`/api/transport/live-schedule?${params.toString()}`);
      if (res.ok) {
        const data: LiveTransportMeta = await res.json();
        setLiveMeta(data);
      }
    } catch {
      // Keep previous clock state gracefully
    } finally {
      setIsRefreshing(false);
    }
  }, [province.id, weather.windSpeedKmh, weather.rainMm]);

  useEffect(() => {
    fetchLiveStatus();
    const timer = setInterval(fetchLiveStatus, 60000);
    return () => clearInterval(timer);
  }, [fetchLiveStatus]);

  // Calculate dynamic traffic/rain multiplier for airport/station/bus transit durations
  const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
  const rainFactor = weather.rainMm >= 10 ? 1.25 : weather.rainMm >= 2 ? 1.12 : 1.0;
  const rushFactor = isRushHour ? 1.18 : 1.0;
  const delayMultiplier = rainFactor * rushFactor;

  const primaryAirportCode = travelExt.transitHubs.airport.codeOrLine.split('/')[0].trim().slice(0, 3);
  const flights: VnaFlightScheduleItem[] =
    VNA_SCHEDULES_BY_AIRPORT[primaryAirportCode] || VNA_SCHEDULES_BY_AIRPORT.HAN;

  const trains: VnrTrainScheduleItem[] =
    VNR_SCHEDULES_BY_PROVINCE[province.id] ||
    getMainlineFallbackTrains(travelExt.transitHubs.railway.nameVi, travelExt.transitHubs.railway.nameEn);

  const vnClock = getVietnamClock();
  const nowDateVn = liveMeta?.vnDate || dateStr;
  const nowMinutesVn = liveMeta?.vnMinutesOfDay ?? (vnClock.hour * 60 + vnClock.minute);
  const nowTimeVn = liveMeta?.vnTime || `${String(vnClock.hour).padStart(2, '0')}:${String(vnClock.minute).padStart(2, '0')}`;

  const statusPillStyle = (tone: 'active' | 'soon' | 'done' | 'scheduled') => {
    switch (tone) {
      case 'active':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
      case 'soon':
        return 'border-blue-200 bg-blue-50 text-blue-700';
      case 'done':
        return 'border-slate-200 bg-slate-100 text-slate-500';
      default:
        return 'border-slate-200 bg-white text-slate-700';
    }
  };

  const hubs = [travelExt.transitHubs.airport, travelExt.transitHubs.railway, travelExt.transitHubs.bus];

  return (
    <div className="space-y-6">
      {/* A. Distance & Directions from Airport, Railway Station & Bus Terminal */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Route className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="text-base font-bold text-slate-950">
                {isEn
                  ? `Transit Distances & Routes from Airport, Train & Bus Hubs — ${province.nameEn}`
                  : `Gợi Ý Quãng Đường Di Chuyển Từ Sân Bay, Nhà Ga & Bến Xe — ${province.name}`}
              </h3>
              <p className="text-xs text-slate-500">
                {isEn
                  ? `Estimated travel times at ${weather.hourLabel} factoring in traffic & ${weather.rainMm > 0 ? 'rain conditions' : 'dry roads'}`
                  : `Ước tính quãng đường & thời gian di chuyển lúc ${weather.hourLabel} (${isRushHour ? 'giờ cao điểm' : 'lưu thông ổn định'}${weather.rainMm > 0 ? `, mưa ${weather.rainMm}mm/h` : ''})`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {hubs.map((hub) => {
            
            const mapsDirUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
              `${province.lat},${province.lng}`
            )}&destination=${encodeURIComponent(`${hub.nameVi}, ${province.name}, Việt Nam`)}`;

            const Icon = hub.kind === 'airport' ? Plane : hub.kind === 'railway' ? TrainFront : Bus;
            const iconColor =
              hub.kind === 'airport' ? 'text-sky-600' : hub.kind === 'railway' ? 'text-amber-600' : 'text-emerald-600';

            return (
              <div key={hub.kind} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${iconColor} shrink-0`} />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {hub.kind === 'airport'
                          ? (isEn ? 'Airport' : 'Sân bay')
                          : hub.kind === 'railway'
                          ? (isEn ? 'Railway Station' : 'Nhà ga tàu hỏa')
                          : (isEn ? 'Bus Terminal' : 'Bến xe liên tỉnh')}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">{isEn ? 'Route not yet verified' : 'Chưa đo tuyến thực tế'}</span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-950">
                    {isEn ? hub.nameEn : hub.nameVi}
                  </h4>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isEn ? hub.routeEn : hub.routeVi}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80">
                  <RouteDistance originLat={province.lat} originLng={province.lng} originLabel={`Tâm tọa độ đại diện tỉnh/thành ${province.name}`} destination={hub.nameVi} area={province.name} lang={lang} compact />
                  <a href={mapsDirUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:underline"><Navigation className="h-3 w-3"/><span>{isEn ? 'Search / directions in Google Maps' : 'Tìm và chỉ đường trên Google Maps'}</span><ExternalLink className="h-3 w-3"/></a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* B. Real-Time Vietnam Airlines & Vietnam Railways (Đường sắt Việt Nam) Schedules */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span>
                {isEn
                  ? `Real-Time Vietnam Airlines & Vietnam Railways (VNR) Schedules — ${province.nameEn}`
                  : `Lịch Trình Máy Bay Vietnam Airlines & Tàu Hỏa Đường Sắt Việt Nam Theo Thời Gian Thực`}
              </span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              {isEn
                ? `Vietnam Time (UTC+7): ${nowTimeVn} (${nowDateVn}) · Airport Hub: ${travelExt.transitHubs.airport.codeOrLine} · Station: ${travelExt.transitHubs.railway.nameEn}`
                : `Giờ Việt Nam (UTC+7): ${nowTimeVn} (${nowDateVn}) · Cảng HK: ${travelExt.transitHubs.airport.codeOrLine} · Nhà ga: ${travelExt.transitHubs.railway.nameVi}`}
            </p>
          </div>

          <button
            type="button"
            onClick={fetchLiveStatus}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Refresh Live Clock & Status' : 'Cập nhật Thời gian thực'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* B1. Vietnam Airlines Live Schedule */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Plane className="h-4 w-4 text-sky-700" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn
                    ? `Vietnam Airlines (${primaryAirportCode})`
                    : `Lịch bay Vietnam Airlines (${primaryAirportCode})`}
                </h4>
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                {liveMeta?.flightWeatherRisk === 'caution' ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Wind/Rain caution' : 'Lưu ý gió/mưa'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Weather clear for flights' : 'Thời tiết bay ổn định'}</span>
                  </span>
                )}
                <a
                  href="https://www.vietnamairlines.com/vn/vi/travel-information/flight-status"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 font-bold hover:underline inline-flex items-center gap-0.5"
                >
                  <span>VNA Live</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2 pr-2">{isEn ? 'Flight' : 'Chuyến bay'}</th>
                    <th className="py-2 px-2">{isEn ? 'Route' : 'Hành trình'}</th>
                    <th className="py-2 px-2 text-right">{isEn ? 'Dep → Arr' : 'Giờ bay'}</th>
                    <th className="py-2 pl-2 text-right">{isEn ? 'Status' : 'Trạng thái'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 tabular-nums">
                  {flights.map((fl) => {
                    const st = getFlightLiveStatus(fl.depTime, fl.arrTime, nowMinutesVn, dateStr, nowDateVn, isEn);
                    return (
                      <tr key={fl.flightNumber} className="hover:bg-white/80">
                        <td className="py-2.5 pr-2 font-mono font-bold whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleLookupFlight(fl.flightNumber)}
                            title={isEn ? `Check live status for ${fl.flightNumber}` : `Tra cứu trạng thái thực tế chuyến ${fl.flightNumber}`}
                            className="text-sky-700 hover:text-blue-900 hover:underline cursor-pointer text-left"
                          >
                            {fl.flightNumber}
                          </button>
                          <span className="block text-[10px] font-sans font-normal text-slate-500">{fl.aircraft}</span>
                        </td>
                        <td className="py-2.5 px-2 font-medium text-slate-900">
                          {isEn ? fl.routeEn : fl.routeVi}
                          <span className="block text-[10px] text-slate-500">{isEn ? fl.frequencyEn : fl.frequencyVi}</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {fl.depTime} → {fl.arrTime}
                        </td>
                        <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                          <span className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-semibold ${statusPillStyle(st.tone)}`}>
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Interactive Real-Time Vietnam Airlines Flight Number Status Lookup */}
            <div className="border-t border-slate-200/80 pt-3.5 space-y-3">
              <div>
                <p className="text-xs font-bold text-slate-950 flex items-center gap-1.5">
                  <Search className="h-3.5 w-3.5 text-sky-700" />
                  <span>
                    {isEn
                      ? 'Real-Time Flight Lookup by Flight Number (Takeoff, Landing & Delay)'
                      : 'Tra Cứu Trạng Thái Chuyến Bay Vietnam Airlines Theo Số Hiệu (Giờ Cất/Hạ Cánh & Chậm Chuyến)'}
                  </span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isEn
                    ? 'Enter a Vietnam Airlines code (e.g. VN209, VN157, VN217) or click any flight number above.'
                    : 'Nhập mã số hiệu chuyến bay Vietnam Airlines (VD: VN209, VN157, VN217, VN1543) hoặc nhấp trực tiếp vào mã chuyến ở bảng trên.'}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLookupFlight();
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={flightQuery}
                  onChange={(e) => setFlightQuery(e.target.value)}
                  placeholder={isEn ? 'Enter flight code (e.g. VN209)...' : 'Nhập số hiệu chuyến bay (VD: VN209, VN157)...'}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                />
                <button
                  type="submit"
                  disabled={isSearchingFlight || !flightQuery.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isSearchingFlight ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                  <span>{isEn ? 'Track Flight' : 'Tra cứu chuyến bay'}</span>
                </button>
              </form>

              {flightError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 font-medium">
                  {flightError}
                </div>
              )}

              {flightResult && flightResult.found && (
                <div className="rounded-xl border border-sky-200 bg-white p-3.5 space-y-3 shadow-2xs">
                  {/* Flight Title & Overall Delay Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold font-mono text-sky-800">
                          {flightResult.flightIata}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          ({flightResult.flightIcao})
                        </span>
                        <span className="text-xs font-semibold text-slate-700">
                          · {flightResult.aircraft}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {flightResult.times?.depDate ? `${isEn ? 'Date' : 'Ngày bay'}: ${flightResult.times.depDate} · ` : ''}
                        {flightResult.provider}
                      </p>
                    </div>

                    {(() => {
                      const stCode = flightResult.statusCode;
                      const delayBadge = formatDelayBadgeText(
                        flightResult.arrDelayMinutes ?? flightResult.depDelayMinutes,
                        isEn
                      );
                      const overallLabel =
                        stCode === 'cancelled'
                          ? (isEn ? 'Cancelled' : 'Đã hủy chuyến')
                          : stCode === 'diverted'
                          ? (isEn ? 'Diverted' : 'Chuyển hướng')
                          : stCode === 'enroute'
                          ? (isEn ? 'In Flight' : 'Đang bay')
                          : stCode === 'arrived'
                          ? (isEn ? 'Arrived' : 'Đã hạ cánh')
                          : stCode === 'delayed'
                          ? (isEn ? 'Delayed' : 'Chậm chuyến')
                          : (isEn ? 'Scheduled' : 'Chưa khởi hành');

                      const badgeColors =
                        stCode === 'cancelled' || stCode === 'diverted' || delayBadge.tone === 'delay'
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : stCode === 'enroute' || stCode === 'arrived'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-blue-200 bg-blue-50 text-blue-700';

                      return (
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${badgeColors}`}>
                            {overallLabel}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                              delayBadge.tone === 'delay'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : delayBadge.tone === 'early'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            {delayBadge.text}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Origin -> Destination Takeoff & Landing Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {/* Origin / Departure */}
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold font-mono text-base text-slate-950">
                          {flightResult.origin?.iata}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600">
                          {flightResult.origin?.terminal ? `Nhà ga T${flightResult.origin.terminal}` : ''}
                          {flightResult.origin?.gate ? ` · Cửa ${flightResult.origin.gate}` : ''}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-700">
                        {flightResult.origin?.name}
                      </p>
                      <div className="border-t border-slate-200 pt-1.5 space-y-1 tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-slate-500">{isEn ? 'Sched. Departure:' : 'Giờ đi theo lịch:'}</span>
                          <strong className="font-mono text-slate-900">{flightResult.times?.depScheduled || '--:--'}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">
                            {flightResult.times?.takeoffActual
                              ? (isEn ? 'Actual Takeoff:' : 'Cất cánh thực tế:')
                              : (isEn ? 'Est. Takeoff:' : 'Cất cánh dự kiến:')}
                          </span>
                          <strong className="font-mono text-blue-700">
                            {flightResult.times?.takeoffActual || flightResult.times?.takeoffEstimated || flightResult.times?.depEstimated || '--:--'}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">{isEn ? 'Dep. Variance:' : 'Chênh lệch cất cánh:'}</span>
                          <strong className="font-mono text-slate-800">
                            {formatDelayBadgeText(flightResult.depDelayMinutes, isEn).text}
                          </strong>
                        </div>
                      </div>
                      {flightResult.origin?.weather && (
                        <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-200/70 font-mono">
                          {isEn ? 'Airport Wx' : 'Thời tiết sân bay'}: {flightResult.origin.weather.tempC ?? '--'}°C · Gió {flightResult.origin.weather.windKmh ?? '--'} km/h · Mưa {flightResult.origin.weather.rainMm ?? 0} mm
                        </p>
                      )}
                    </div>

                    {/* Destination / Arrival */}
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold font-mono text-base text-slate-950 flex items-center gap-1">
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                          <span>{flightResult.destination?.iata}</span>
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600">
                          {flightResult.destination?.terminal ? `Nhà ga T${flightResult.destination.terminal}` : ''}
                          {flightResult.destination?.gate ? ` · Cửa ${flightResult.destination.gate}` : ''}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-700">
                        {flightResult.destination?.name}
                      </p>
                      <div className="border-t border-slate-200 pt-1.5 space-y-1 tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-slate-500">{isEn ? 'Sched. Arrival:' : 'Giờ đến theo lịch:'}</span>
                          <strong className="font-mono text-slate-900">{flightResult.times?.arrScheduled || '--:--'}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">
                            {flightResult.times?.landingActual
                              ? (isEn ? 'Actual Landing:' : 'Hạ cánh thực tế:')
                              : (isEn ? 'Est. Landing:' : 'Hạ cánh dự kiến:')}
                          </span>
                          <strong className="font-mono text-emerald-700">
                            {flightResult.times?.landingActual || flightResult.times?.landingEstimated || flightResult.times?.arrEstimated || '--:--'}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">{isEn ? 'Arr. Variance:' : 'Chênh lệch hạ cánh:'}</span>
                          <strong className="font-mono text-slate-800">
                            {formatDelayBadgeText(flightResult.arrDelayMinutes, isEn).text}
                          </strong>
                        </div>
                      </div>
                      {flightResult.destination?.weather && (
                        <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-200/70 font-mono">
                          {isEn ? 'Airport Wx' : 'Thời tiết sân bay'}: {flightResult.destination.weather.tempC ?? '--'}°C · Gió {flightResult.destination.weather.windKmh ?? '--'} km/h · Mưa {flightResult.destination.weather.rainMm ?? 0} mm
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Recent/Upcoming Legs & Official Links */}
                  {flightResult.recentLegs && flightResult.recentLegs.length > 0 && (
                    <div className="border-t border-slate-100 pt-2 space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-600">
                        {isEn ? 'Recent & Upcoming Flight Legs:' : 'Các chặng bay gần nhất & sắp tới:'}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                        {flightResult.recentLegs.slice(0, 4).map((leg, i) => {
                          const legBadge = formatDelayBadgeText(leg.delayMinutes, isEn);
                          return (
                            <div key={i} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1.5">
                              <span className="font-mono text-slate-700">
                                {leg.date || '--'} · {leg.originIata}→{leg.destIata} ({leg.depActualOrEst || leg.depScheduled || '--'}–{leg.arrActualOrEst || leg.arrScheduled || '--'})
                              </span>
                              <span className={`font-semibold ${legBadge.tone === 'delay' ? 'text-rose-700' : legBadge.tone === 'early' ? 'text-emerald-700' : 'text-slate-600'}`}>
                                {legBadge.text}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] border-t border-slate-100 pt-2">
                    <a
                      href={flightResult.officialTrackerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-700 font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <span>{isEn ? 'View live radar on FlightAware' : 'Xem đường bay trực tiếp trên FlightAware'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href={flightResult.vietnamAirlinesStatusUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <span>{isEn ? 'Vietnam Airlines Official Status' : 'Trang Vietnam Airlines chính thức'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* B2. Vietnam Railways (Đường sắt Việt Nam) Live Schedule */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2">
                <TrainFront className="h-4 w-4 text-amber-700" />
                <h4 className="text-sm font-bold text-slate-950">
                  {isEn
                    ? `Vietnam Railways (${travelExt.transitHubs.railway.nameEn})`
                    : `Giờ tàu Đường sắt Việt Nam (${travelExt.transitHubs.railway.nameVi.split('(')[0].trim()})`}
                </h4>
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                {liveMeta?.railWeatherRisk === 'caution' ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Heavy rain track check' : 'Lưu ý mưa lớn đường ray'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Rail corridor normal' : 'Tuyến đường sắt thông suốt'}</span>
                  </span>
                )}
                <a
                  href="https://dsvn.vn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 font-bold hover:underline inline-flex items-center gap-0.5"
                >
                  <span>dsvn.vn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2 pr-2">{isEn ? 'Train' : 'Mác tàu'}</th>
                    <th className="py-2 px-2">{isEn ? 'Route & Direction' : 'Tuyến & Hướng chạy'}</th>
                    <th className="py-2 px-2 text-right">{isEn ? 'Arr / Dep' : 'Giờ đến / đi'}</th>
                    <th className="py-2 pl-2 text-right">{isEn ? 'Status' : 'Trạng thái'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 tabular-nums">
                  {trains.map((tr) => {
                    const st = getTrainLiveStatus(tr.arrTime, tr.depTime, nowMinutesVn, dateStr, nowDateVn, isEn);
                    return (
                      <tr key={tr.trainCode} className="hover:bg-white/80">
                        <td className="py-2.5 pr-2 font-mono font-bold text-amber-800 whitespace-nowrap">
                          {tr.trainCode}
                          <span className="block text-[10px] font-sans font-normal text-slate-500">
                            {isEn ? tr.directionEn : tr.directionVi}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 font-medium text-slate-900">
                          {isEn ? tr.lineEn : tr.lineVi}
                          <span className="block text-[10px] text-slate-500">{isEn ? tr.durationNoteEn : tr.durationNoteVi}</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {tr.arrTime !== '--:--' && tr.depTime !== '--:--'
                            ? `${tr.arrTime} → ${tr.depTime}`
                            : tr.depTime !== '--:--'
                            ? `${isEn ? 'Dep' : 'Đi'} ${tr.depTime}`
                            : `${isEn ? 'Arr' : 'Đến'} ${tr.arrTime}`}
                        </td>
                        <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                          <span className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-semibold ${statusPillStyle(st.tone)}`}>
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
