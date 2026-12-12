import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CloudRain,
  Droplets,
  ExternalLink,
  Flame,
  Info,
  Mountain,
  RefreshCw,
  ShieldAlert,
  Snowflake,
  Sun,
  Thermometer,
  Waves,
  Wind
} from 'lucide-react';
import { Language } from '../types';

type HazardKind = 'rain' | 'wind' | 'heat' | 'dry' | string;

interface HazardNotification {
  id: string;
  source: string;
  type: string;
  alertLevel: 'red' | 'orange' | 'green' | string;
  title: string;
  severityText?: string;
  fromDate: string | null;
  toDate: string | null;
  lat: number | null;
  lng: number | null;
  country?: string;
  isCurrent?: boolean;
  url: string;
}

interface OutlookIndicator {
  kind: HazardKind;
  level: 'high' | 'watch' | string;
  value: number;
  unit: string;
  date: string;
}

interface OutlookRegion {
  id: string;
  nameVi: string;
  nameEn: string;
  lat: number;
  lng: number;
  isMarine?: boolean;
  indicators: OutlookIndicator[];
  summary?: {
    maxRain3d: number;
    maxGust3d: number;
    maxTemp3d: number;
    minTemp3d: number | null;
    rain5d: number;
  };
}

interface HazardDigest {
  fetchedAt: string;
  windowDays: number;
  notifications: HazardNotification[];
  outlook: OutlookRegion[];
  disclaimer?: { vi: string; en: string };
  sources?: { name: string; url: string; license?: string }[];
  windReference?: string;
}

interface HazardEarlyWarningPanelProps {
  lang?: Language;
  variant?: 'full' | 'compact';
}

const HAZARD_TYPE_META: Record<string, { labelVi: string; labelEn: string }> = {
  TC: { labelVi: 'Bão / áp thấp nhiệt đới', labelEn: 'Tropical cyclone' },
  FL: { labelVi: 'Lũ lụt', labelEn: 'Flood' },
  DR: { labelVi: 'Hạn hán', labelEn: 'Drought' },
  WF: { labelVi: 'Cháy rừng', labelEn: 'Wildfire' },
  EQ: { labelVi: 'Động đất', labelEn: 'Earthquake' },
  VO: { labelVi: 'Núi lửa', labelEn: 'Volcanic activity' },
  ST: { labelVi: 'Bão tuyết / thời tiết nguy hiểm', labelEn: 'Severe weather' }
};

function hazardIcon(type: string) {
  switch (type) {
    case 'TC':
      return Waves;
    case 'FL':
      return Droplets;
    case 'DR':
      return Sun;
    case 'WF':
      return Flame;
    case 'EQ':
      return Activity;
    case 'VO':
      return Mountain;
    default:
      return AlertTriangle;
  }
}

function indicatorIcon(kind: HazardKind) {
  switch (kind) {
    case 'rain':
      return CloudRain;
    case 'wind':
      return Wind;
    case 'heat':
      return Thermometer;
    case 'dry':
      return Flame;
    case 'cold':
      return Snowflake;
    default:
      return AlertTriangle;
  }
}

function formatDate(value: string | null, lang: Language): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function levelStyles(level: string) {
  switch (level) {
    case 'red':
      return { dot: 'bg-red-500', pill: 'bg-red-100 text-red-800 border-red-300', row: 'border-red-200' };
    case 'orange':
      return { dot: 'bg-amber-500', pill: 'bg-amber-100 text-amber-800 border-amber-300', row: 'border-amber-200' };
    default:
      return { dot: 'bg-emerald-500', pill: 'bg-emerald-100 text-emerald-800 border-emerald-300', row: 'border-emerald-200' };
  }
}

export const HazardEarlyWarningPanel: React.FC<HazardEarlyWarningPanelProps> = ({
  lang = 'vi',
  variant = 'full'
}) => {
  const isEn = lang === 'en';
  const isCompact = variant === 'compact';
  const [digest, setDigest] = useState<HazardDigest | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch('/api/weather/hazards', { signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as HazardDigest;
      setDigest(data);
    } catch (error: any) {
      if (error?.name !== 'AbortError') setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const notifications = digest?.notifications || [];
  const outlook = digest?.outlook || [];
  const visibleNotifications = isCompact ? notifications.slice(0, 3) : notifications;
  const regionsWithIndicators = outlook.filter((region) => region.indicators.length > 0);
  const quietRegions = outlook.length - regionsWithIndicators.length;
  const statement = digest?.disclaimer
    ? isEn
      ? digest.disclaimer.en
      : digest.disclaimer.vi
    : isEn
    ? 'Reference digest of third-party sources and Open-Meteo model indicators. This is not an official warning.'
    : 'Thông tin tham khảo từ nguồn bên thứ ba và chỉ báo mô hình Open-Meteo. Đây không phải cảnh báo chính thức.';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-md animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-rose-50 via-white to-amber-50 px-4 py-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white shadow-sm">
            <ShieldAlert className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wide text-slate-950 sm:text-base">
              {isEn
                ? 'Early hazard watch — Vietnam & the East Sea'
                : 'Cảnh báo sớm thiên tai — Việt Nam & Biển Đông'}
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600">
              {isEn
                ? `Third-party notifications (GDACS, USGS) + Open-Meteo model indicators · last ${digest?.windowDays ?? 14} days`
                : `Tin từ bên thứ ba (GDACS, USGS) + chỉ báo mô hình Open-Meteo · ${digest?.windowDays ?? 14} ngày gần nhất`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {digest?.fetchedAt && (
            <span className="hidden text-[10px] font-medium text-slate-500 sm:inline">
              {isEn ? 'Updated' : 'Cập nhật'}{' '}
              {new Date(digest.fetchedAt).toLocaleTimeString(isEn ? 'en-GB' : 'vi-VN', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          )}
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            title={isEn ? 'Refresh digest' : 'Tải lại dữ liệu'}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] leading-relaxed text-amber-900">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>{statement}</p>
      </div>

      {loading && !digest ? (
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-16 animate-pulse rounded-xl border border-slate-100 bg-slate-50" />
          ))}
        </div>
      ) : failed && !digest ? (
        <div className="flex flex-col items-start gap-2 p-4 text-xs text-slate-700">
          <p className="flex items-center gap-2 font-semibold text-rose-700">
            <AlertTriangle className="h-4 w-4" />
            {isEn ? 'Could not reach the hazard digest service.' : 'Không tải được dữ liệu cảnh báo sớm.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <a className="font-semibold text-blue-700 hover:underline" href="https://www.gdacs.org/" target="_blank" rel="noopener noreferrer">
              GDACS
            </a>
            <a className="font-semibold text-blue-700 hover:underline" href="https://earthquake.usgs.gov/earthquakes/map/" target="_blank" rel="noopener noreferrer">
              USGS
            </a>
            <a className="font-semibold text-blue-700 hover:underline" href="https://www.windy.com/?16.0,108.2,6" target="_blank" rel="noopener noreferrer">
              Windy
            </a>
          </div>
        </div>
      ) : (
        <div className={`grid gap-4 p-4 ${isCompact ? '' : 'lg:grid-cols-12'}`}>
          {/* Third-party hazard notifications */}
          <div className={isCompact ? '' : 'lg:col-span-7'}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                {isEn ? 'Third-party notifications' : 'Tin cảnh báo từ nguồn quốc tế'}
              </h3>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                {notifications.length}
              </span>
            </div>

            {notifications.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-[11px] font-medium text-emerald-900">
                {isEn
                  ? 'No GDACS or USGS event inside the Vietnam / East Sea window in the selected period.'
                  : 'Không có sự kiện GDACS hoặc USGS trong vùng Việt Nam / Biển Đông ở giai đoạn đã chọn.'}
              </div>
            ) : (
              <ul className="space-y-2">
                {visibleNotifications.map((item) => {
                  const meta = HAZARD_TYPE_META[item.type] || {
                    labelVi: item.type || 'Sự kiện',
                    labelEn: item.type || 'Hazard'
                  };
                  const Icon = hazardIcon(item.type);
                  const styles = levelStyles(item.alertLevel);
                  return (
                    <li
                      key={item.id}
                      className={`rounded-xl border bg-white p-2.5 shadow-xs transition-colors hover:bg-slate-50 ${styles.row}`}
                    >
                      <div className="flex items-start gap-2">
                        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${styles.dot}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase ${styles.pill}`}>
                              {item.alertLevel}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                              <Icon className="h-3 w-3" />
                              {isEn ? meta.labelEn : meta.labelVi}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">{item.source}</span>
                            {item.isCurrent === false && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                                {isEn ? 'past' : 'đã qua'}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs font-semibold leading-snug text-slate-900">{item.title}</p>

                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500">
                            {item.severityText && <span>{item.severityText}</span>}
                            {item.fromDate && <span>{formatDate(item.fromDate, isEn ? 'en' : 'vi')}</span>}
                            {item.country && <span>· {item.country}</span>}
                            {typeof item.lat === 'number' && typeof item.lng === 'number' && (
                              <span className="font-mono">
                                {item.lat.toFixed(1)}°, {item.lng.toFixed(1)}°
                              </span>
                            )}
                          </div>
                        </div>

                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-1 text-[10px] font-bold text-blue-700 hover:bg-blue-50 hover:underline"
                        >
                          {isEn ? 'Details' : 'Chi tiết'}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {isCompact && notifications.length > visibleNotifications.length && (
              <p className="mt-2 text-[10px] font-medium text-slate-500">
                {isEn
                  ? `+${notifications.length - visibleNotifications.length} more in the full panel`
                  : `+${notifications.length - visibleNotifications.length} tin khác trong bảng đầy đủ`}
              </p>
            )}
          </div>

          {/* Open-Meteo model indicators */}
          {!isCompact && (
            <div className="lg:col-span-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                  <CloudRain className="h-3.5 w-3.5 text-sky-600" />
                  {isEn ? 'Model indicators (3–5 days)' : 'Chỉ báo mô hình (3–5 ngày tới)'}
                </h3>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                  {regionsWithIndicators.length}/{outlook.length}
                </span>
              </div>

              {regionsWithIndicators.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-[11px] font-medium text-slate-600">
                  {isEn
                    ? 'No notable rain, gust, heat or dry-spell indicator for the sampled regions.'
                    : 'Không có chỉ báo mưa lớn, gió giật, nắng nóng hay khô hạn đáng chú ý cho các vùng mẫu.'}
                </div>
              ) : (
                <ul className="space-y-2">
                  {regionsWithIndicators.map((region) => (
                    <li key={region.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-slate-800">
                          {isEn ? region.nameEn : region.nameVi}
                        </span>
                        <span className="font-mono text-[9px] text-slate-400">
                          {region.lat.toFixed(1)}°, {region.lng.toFixed(1)}°
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {region.indicators.map((indicator, index) => {
                          const Icon = indicatorIcon(indicator.kind);
                          const high = indicator.level === 'high';
                          const label =
                            indicator.kind === 'rain'
                              ? isEn ? 'Heavy rain' : 'Mưa lớn'
                              : indicator.kind === 'wind'
                              ? isEn ? 'Strong gusts' : 'Gió giật mạnh'
                              : indicator.kind === 'heat'
                              ? isEn ? 'Heat' : 'Nắng nóng'
                              : indicator.kind === 'cold'
                              ? isEn ? 'Cold surge' : 'Không khí lạnh'
                              : isEn ? 'Dry / fire weather' : 'Khô hạn / cháy rừng';
                          return (
                            <span
                              key={`${region.id}-${indicator.kind}-${index}`}
                              className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-semibold ${
                                high
                                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                                  : 'border-amber-300 bg-amber-50 text-amber-900'
                              }`}
                              title={`${label}: ${indicator.value} ${indicator.unit} (${indicator.date})`}
                            >
                              <Icon className="h-3 w-3" />
                              <span>{label}</span>
                              <span className="font-mono font-bold">
                                {indicator.value} {indicator.unit}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {quietRegions > 0 && (
                <p className="mt-2 text-[10px] font-medium text-slate-500">
                  {isEn
                    ? `${quietRegions} sampled region(s) show no notable model indicator.`
                    : `${quietRegions} vùng mẫu không có chỉ báo mô hình đáng chú ý.`}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[10px] text-slate-500">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {digest?.sources?.map((source) => (
            <a
              key={source.name}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline"
            >
              {source.name}
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ))}
        </div>
        <a
          href={digest?.windReference || 'https://www.windy.com/?16.0,108.2,6'}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
        >
          <Wind className="h-3 w-3" />
          {isEn ? 'Open Windy forecast map' : 'Mở bản đồ dự báo Windy'}
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>
    </section>
  );
};
