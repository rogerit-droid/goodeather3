import React, { useState } from 'react';
import { StationForecast, VietnamMacroRegion, Language } from '../types';
import { 
  CloudRain, 
  Thermometer, 
  Wind, 
  AlertTriangle, 
  Droplets,
  Filter,
  Search,
  Waves,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { UI_TEXT } from '../data/translations';

interface RegionalGridProps {
  stations: StationForecast[];
  selectedStationId?: string;
  onSelectStation: (station: StationForecast) => void;
  lang?: Language;
}

export const RegionalGrid: React.FC<RegionalGridProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
  lang = 'vi'
}) => {
  const [macroFilter, setMacroFilter] = useState<'all' | VietnamMacroRegion>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const t = UI_TEXT[lang];

  const filteredStations = stations.filter((st) => {
    // 1. Macro region filter
    if (macroFilter !== 'all' && st.macroRegion !== macroFilter) {
      return false;
    }

    // 2. Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = st.name.toLowerCase().includes(q) || (st.nameEn && st.nameEn.toLowerCase().includes(q));
      const matchProvince = st.province.toLowerCase().includes(q) || (st.provinceEn && st.provinceEn.toLowerCase().includes(q));
      const matchRegion = st.regionName.toLowerCase().includes(q) || (st.regionNameEn && st.regionNameEn.toLowerCase().includes(q));
      return matchName || matchProvince || matchRegion;
    }

    return true;
  });

  const getRiskBadge = (st: StationForecast) => {
    if (st.floodRisk === 'critical' || st.landslideRisk === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
          <AlertTriangle className="h-3 w-3 text-rose-600" />
          <span>{lang === 'vi' ? 'MÔ HÌNH: CAO' : 'MODEL: HIGH'}</span>
        </span>
      );
    }
    if (st.floodRisk === 'high' || st.landslideRisk === 'high') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
          <AlertTriangle className="h-3 w-3 text-amber-600" />
          <span>{lang === 'vi' ? 'MÔ HÌNH: TRUNG BÌNH' : 'MODEL: MODERATE'}</span>
        </span>
      );
    }
    return (
      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
        {lang === 'vi' ? 'MÔ HÌNH: THẤP' : 'MODEL: LOW'}
      </span>
    );
  };

  return (
    <div className="space-y-4 animate-fade-in text-slate-900">
      
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Macro Region Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <div className="flex items-center gap-1 text-xs text-slate-600 px-1 hidden lg:flex font-semibold">
            <Filter className="h-3.5 w-3.5 text-blue-600" />
            <span>{lang === 'vi' ? 'Miền:' : 'Region:'}</span>
          </div>

          {(['all', 'north', 'central', 'south', 'islands'] as const).map((reg) => (
            <button
              key={reg}
              onClick={() => setMacroFilter(reg)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
                macroFilter === reg
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {t.regions[reg]}
            </button>
          ))}
        </div>

      </div>

      {/* Result Count and Summary */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1 font-medium">
        <span>
          {lang === 'vi' 
            ? `Hiển thị ${filteredStations.length} / ${stations.length} trạm quan trắc khí tượng thủy văn` 
            : `Displaying ${filteredStations.length} of ${stations.length} weather stations`}
        </span>
        <span className="text-[11px] text-blue-700 font-bold font-mono">
          Mạng lưới trạm tham khảo · WMO / Open-Meteo
        </span>
      </div>

      {/* Stations Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredStations.map((st) => {
          const isSelected = selectedStationId === st.id;
          const displayName = lang === 'vi' ? st.name : (st.nameEn || st.name);
          const displayRegion = lang === 'vi' ? st.regionName : (st.regionNameEn || st.regionName);
          const displayCondition = lang === 'vi' ? st.conditionSummary : (st.conditionSummaryEn || st.conditionSummary);

          return (
            <div
              key={st.id}
              onClick={() => onSelectStation(st)}
              className={`group cursor-pointer rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'bg-blue-50/60 border-blue-500 shadow-md ring-1 ring-blue-500'
                  : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-md'
              }`}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 mb-2.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className={`h-3.5 w-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-600'}`} />
                      <h4 className="font-bold text-slate-900 text-sm tracking-tight group-hover:text-blue-700 transition-colors">
                        {displayName}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium pl-5">
                      {displayRegion}
                    </p>
                  </div>
                  {getRiskBadge(st)}
                </div>

                {/* Core Metrics */}
                <div className="grid grid-cols-2 gap-2 my-2 text-xs">
                  
                  {/* Temp */}
                  <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200">
                    <span className="text-[10px] text-slate-600 font-semibold flex items-center gap-1">
                      <Thermometer className="h-3 w-3 text-rose-600" />
                      <span>{t.metrics.tempRange}</span>
                    </span>
                    <p className="font-extrabold text-slate-900 text-sm mt-0.5">
                      {st.tempMin}° - {st.tempMax}°C
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {t.metrics.feelsLike} ~{st.tempMax + 2}°C
                    </p>
                  </div>

                  {/* Rainfall */}
                  <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200">
                    <span className="text-[10px] text-slate-600 font-semibold flex items-center gap-1">
                      <CloudRain className="h-3 w-3 text-purple-600" />
                      <span>{t.metrics.rainfall24h}</span>
                    </span>
                    <p className={`font-extrabold text-sm mt-0.5 ${
                      st.rainMm24h >= 150 ? 'text-purple-700' :
                      st.rainMm24h >= 60 ? 'text-amber-700' : 'text-blue-700'
                    }`}>
                      {st.rainMm24h} mm
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      PoP: {st.pop}%
                    </p>
                  </div>

                </div>

                {/* Wind & Condition */}
                <div className="space-y-1 text-[11px] text-slate-700 pt-1 font-medium">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1">
                      <Wind className="h-3 w-3 text-blue-600" />
                      <span>{t.metrics.wind}:</span>
                    </span>
                    <span className="font-bold text-slate-900">
                      {st.windDirection} {st.windSpeedKmh} km/h (giật {st.windGustKmh})
                    </span>
                  </div>

                  {st.tideLevelMeters && (
                    <div className="flex items-center justify-between text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[10px]">
                      <span className="flex items-center gap-1 font-semibold">
                        <Waves className="h-3 w-3 text-amber-600" />
                        <span>{t.metrics.tideAlert}:</span>
                      </span>
                      <span className="font-bold">{st.tideLevelMeters}m</span>
                    </div>
                  )}

                  <p className="text-[11px] text-slate-600 italic line-clamp-2 pt-1 border-t border-slate-100">
                    "{displayCondition}"
                  </p>
                </div>
              </div>

              {/* Card Footer Button */}
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 font-mono">
                  {st.lat.toFixed(1)}°N, {st.lng.toFixed(1)}°E
                </span>
                <span className={`font-bold flex items-center gap-1 ${
                  isSelected ? 'text-blue-700' : 'text-slate-600 group-hover:text-blue-700'
                }`}>
                  <span>{lang === 'vi' ? 'Xem chi tiết' : 'View Dossier'}</span>
                  <span>→</span>
                </span>
              </div>

            </div>
          );
        })}
      </div>

      {filteredStations.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-600 text-sm font-medium">
            {lang === 'vi' ? 'Không tìm thấy trạm khí tượng phù hợp với từ khóa.' : 'No weather stations match your search.'}
          </p>
          <button
            onClick={() => { setSearchQuery(''); setMacroFilter('all'); }}
            className="mt-3 px-3 py-1.5 rounded-lg bg-slate-100 text-xs text-blue-700 font-bold hover:bg-slate-200 cursor-pointer"
          >
            {lang === 'vi' ? 'Đặt lại bộ lọc' : 'Reset Filters'}
          </button>
        </div>
      )}

    </div>
  );
};
