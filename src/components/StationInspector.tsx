import React from 'react';
import { StationForecast, Language } from '../types';
import { 
  CloudRain, 
  Thermometer, 
  Wind, 
  Droplets, 
  Gauge, 
  AlertTriangle, 
  Waves, 
  Mountain, 
  Compass,
  TrendingUp,
  X,
  Sun
} from 'lucide-react';
import { UI_TEXT } from '../data/translations';

interface StationInspectorProps {
  station: StationForecast;
  onClose?: () => void;
  lang?: Language;
}

export const StationInspector: React.FC<StationInspectorProps> = ({ 
  station, 
  onClose,
  lang = 'vi'
}) => {
  const maxHourlyRain = Math.max(...station.hourly.map((h) => h.rainMm), 10);
  const t = UI_TEXT[lang];

  const displayName = lang === 'vi' ? station.name : (station.nameEn || station.name);
  const displayProvince = lang === 'vi' ? station.province : (station.provinceEn || station.province);
  const displayRegion = lang === 'vi' ? station.regionName : (station.regionNameEn || station.regionName);
  const displayCondition = lang === 'vi' ? station.conditionSummary : (station.conditionSummaryEn || station.conditionSummary);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-md animate-fade-in text-slate-900">
      
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
              {displayName}
            </h3>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 border border-blue-200">
              {displayProvince} ({displayRegion})
            </span>
            <span className="text-xs text-slate-500 font-mono font-medium">
              {station.lat.toFixed(2)}°N, {station.lng.toFixed(2)}°E
            </span>
          </div>
          <p className="text-sm font-semibold text-amber-700 mt-1">
            "{displayCondition}"
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
        
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold mb-1">
            <Thermometer className="h-3.5 w-3.5 text-rose-600" />
            <span>{t.metrics.tempRange}</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-900">{station.tempMin}° - {station.tempMax}°</span>
            <span className="text-xs text-slate-500 font-bold">C</span>
          </div>
          <p className="text-[11px] text-slate-600 font-medium mt-0.5">{t.metrics.feelsLike}: ~{station.feelsLike}°C</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold mb-1">
            <CloudRain className="h-3.5 w-3.5 text-purple-600" />
            <span>{t.metrics.rainfall24h}</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-purple-700">{station.rainMm24h}</span>
            <span className="text-xs text-slate-500 font-bold">mm</span>
          </div>
          <p className="text-[11px] text-purple-800 font-bold mt-0.5">{t.metrics.pop}: {station.pop}%</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold mb-1">
            <Wind className="h-3.5 w-3.5 text-blue-600" />
            <span>{t.metrics.wind}</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-900">{station.windSpeedKmh}</span>
            <span className="text-xs text-slate-500 font-bold">km/h</span>
          </div>
          <p className="text-[11px] text-blue-800 font-bold mt-0.5">
            {station.windDirection} • Giật {station.windGustKmh} km/h
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold mb-1">
            <Droplets className="h-3.5 w-3.5 text-blue-600" />
            <span>{t.metrics.humidity} & Khí Áp</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-900">{station.humidity}%</span>
          </div>
          <p className="text-[11px] text-slate-600 font-medium mt-0.5">{station.pressureHpa} hPa • UV {station.uvIndex}</p>
        </div>

      </div>

      {/* Model reference indicators for Station (not official risk levels) */}
      {(station.marineAlert || station.tideAlert || station.floodRisk === 'critical' || station.landslideRisk === 'critical') && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 mb-4 text-xs space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-amber-900 font-bold">
            <AlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-600" />
            <span>{lang === 'vi' ? 'CHỈ SỐ MÔ HÌNH THAM KHẢO (KHÔNG PHẢI CẢNH BÁO CHÍNH THỨC)' : 'MODEL REFERENCE INDICATORS (NOT OFFICIAL WARNINGS)'}</span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-900">
            {lang === 'vi'
              ? 'Các chỉ số dưới đây do mô hình tính toán, không phải cấp độ rủi ro thiên tai chính thức. Đây là thông tin tham khảo, không phải dự báo chính thức của cơ quan khí tượng.'
              : 'The indicators below are model-derived and are not official disaster risk levels. They are reference information, not official forecasts from any meteorological agency.'}
          </p>
          {station.marineAlert && (
            <p className="text-amber-950 flex items-start gap-1.5 font-medium">
              <span className="font-bold text-amber-800">• {t.metrics.marineAlert}:</span> {station.marineAlert}
            </p>
          )}
          {station.tideAlert && (
            <p className="text-amber-950 flex items-start gap-1.5 font-medium">
              <span className="font-bold text-amber-800">• {t.metrics.tideAlert}:</span> {station.tideAlert}
            </p>
          )}
          <div className="flex items-center gap-4 pt-1 text-[11px] flex-wrap font-medium">
            <span className="flex items-center gap-1 text-slate-700">
              <Waves className="h-3.5 w-3.5 text-blue-600" />
              <span>{t.metrics.floodRisk}:</span>
              <strong className={station.floodRisk === 'critical' ? 'text-rose-700 font-bold' : 'text-amber-700 font-bold'}>
                {station.floodRisk === 'critical' ? (lang === 'vi' ? 'MÔ HÌNH: CAO' : 'MODEL: HIGH') : station.floodRisk.toUpperCase()}
              </strong>
            </span>
            <span className="flex items-center gap-1 text-slate-700">
              <Mountain className="h-3.5 w-3.5 text-amber-600" />
              <span>{t.metrics.landslideRisk}:</span>
              <strong className={station.landslideRisk === 'critical' ? 'text-rose-700 font-bold' : 'text-slate-600 font-bold'}>
                {station.landslideRisk === 'critical' ? (lang === 'vi' ? 'MÔ HÌNH: CAO' : 'MODEL: HIGH') : station.landslideRisk.toUpperCase()}
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* Hourly Meteogram (Rainfall Bar + Temp) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 mb-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
            <span>{t.inspector.hourlyTrend}</span>
          </p>
          <span className="text-[11px] text-slate-500 font-medium">
            {lang === 'vi' ? 'Cột: Lượng mưa (mm) | Số trên: Nhiệt độ (°C)' : 'Bars: Rain (mm) | Number: Temp (°C)'}
          </span>
        </div>

        {/* Meteogram visualization */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-4 pb-2 border-b border-slate-200">
          {station.hourly.map((h, idx) => {
            const barHeightPct = Math.min((h.rainMm / maxHourlyRain) * 100, 100);
            return (
              <div key={idx} className="flex flex-col items-center">
                {/* Temp */}
                <span className="text-xs font-bold text-slate-800 mb-1">{h.temp}°</span>
                
                {/* Rain bar container */}
                <div className="h-24 w-full max-w-[28px] bg-slate-200 rounded-t flex flex-col justify-end p-0.5 relative group">
                  <div 
                    className="w-full rounded-t bg-gradient-to-t from-blue-600 via-indigo-600 to-sky-500 transition-all duration-300"
                    style={{ height: `${Math.max(barHeightPct, 4)}%` }}
                  />
                  {/* Tooltip on hover */}
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 text-[10px] text-white px-1.5 py-0.5 rounded shadow-md whitespace-nowrap z-10 font-bold">
                    {h.rainMm} mm
                  </div>
                </div>

                {/* Rain mm text */}
                <span className="text-[10px] font-bold text-purple-700 mt-1">{h.rainMm}mm</span>
                {/* Time */}
                <span className="text-[11px] text-slate-600 font-semibold">{h.time}</span>
                {/* Condition small */}
                <span className="text-[9px] text-slate-500 text-center line-clamp-1 mt-0.5 font-medium">{h.condition}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Numerical Models Consensus Matrix for this Station */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 shadow-xs">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
          {t.inspector.modelComparison}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="rounded-lg bg-white p-2.5 border border-slate-200 shadow-xs">
            <span className="text-[11px] text-slate-600 font-semibold">ECMWF IFS/AIFS:</span>
            <p className="text-base font-bold text-purple-700 mt-0.5">{station.ecmwfRain} mm</p>
            <span className="text-[10px] text-slate-500 font-medium">Mô hình Châu Âu (9km)</span>
          </div>
          <div className="rounded-lg bg-white p-2.5 border border-slate-200 shadow-xs">
            <span className="text-[11px] text-slate-600 font-semibold">NOAA GFS (Hoa Kỳ):</span>
            <p className="text-base font-bold text-blue-700 mt-0.5">{station.gfsRain} mm</p>
            <span className="text-[10px] text-slate-500 font-medium">Mô hình NCEP GFS</span>
          </div>
          <div className="rounded-lg bg-white p-2.5 border border-slate-200 shadow-xs">
            <span className="text-[11px] text-slate-600 font-semibold">JMA GSM (Nhật Bản):</span>
            <p className="text-base font-bold text-indigo-700 mt-0.5">{station.jmaRain} mm</p>
            <span className="text-[10px] text-slate-500 font-medium">Khí tượng Nhật Bản</span>
          </div>
          <div className="rounded-lg bg-blue-50/70 p-2.5 border border-blue-200 shadow-xs">
            <span className="text-[11px] text-blue-800 font-bold">Tổ Hợp AI S2S:</span>
            <p className="text-base font-extrabold text-blue-700 mt-0.5">{station.aiEnsembleRain} mm</p>
            <span className="text-[10px] text-blue-600 font-semibold">Trọng số Đa mô hình</span>
          </div>
        </div>
      </div>

    </div>
  );
};
