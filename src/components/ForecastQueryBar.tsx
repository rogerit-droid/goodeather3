import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  Search,
  Calendar,
  Clock,
  Eye,
  Check
} from 'lucide-react';
import {
  VIETNAM_34_PROVINCES,
  Province34,
  searchProvinces34
} from '../data/provinces34';
import { Language } from '../types';

interface ForecastQueryBarProps {
  draftProvince: Province34;
  draftDate: string;
  draftHour: number;
  hasPendingChanges: boolean;
  onChangeProvince: (prov: Province34) => void;
  onChangeDate: (dateStr: string) => void;
  onChangeHour: (hour: number) => void;
  onViewForecast: () => void;
  lang: Language;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export const ForecastQueryBar: React.FC<ForecastQueryBarProps> = ({
  draftProvince,
  draftDate,
  draftHour,
  hasPendingChanges,
  onChangeProvince,
  onChangeDate,
  onChangeHour,
  onViewForecast,
  lang
}) => {
  const isEn = lang === 'en';
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Province34[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [year, month, day] = draftDate.split('-').map(Number);
  const maxDays = getDaysInMonth(year || 2026, month || 1);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 0) {
      setSearchResults(searchProvinces34(val));
      setIsSearchOpen(true);
    } else {
      setSearchResults([]);
      setIsSearchOpen(false);
    }
  };

  const handleSelectSearchResult = (prov: Province34) => {
    onChangeProvince(prov);
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchOpen(false);
  };

  const handleProvinceSelectChange = (provId: string) => {
    const prov = VIETNAM_34_PROVINCES.find((p) => p.id === provId);
    if (prov) {
      onChangeProvince(prov);
    }
  };

  const handlePartDateChange = (newYear: number, newMonth: number, newDay: number) => {
    const clampedDay = Math.min(newDay, getDaysInMonth(newYear, newMonth));
    const mStr = newMonth.toString().padStart(2, '0');
    const dStr = clampedDay.toString().padStart(2, '0');
    onChangeDate(`${newYear}-${mStr}-${dStr}`);
  };

  return (
    <section
      aria-label={isEn ? 'Select 34 provinces, date, and hour' : 'Chọn 34 tỉnh thành phố, ngày tháng năm và giờ'}
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
    >
      {/* Top Row: Title & Quick Search across 34 Provinces/Cities */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-950 tracking-tight">
            {isEn
              ? 'Vietnam 34-Province Weather Lookup & Local Utilities'
              : 'Tra Cứu Thời Tiết 34 Tỉnh/Thành Phố Sau Sáp Nhập'}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {isEn
              ? 'Select any of Vietnam’s 34 post-merger provinces/cities, date, and hour, then click View.'
              : 'Chọn 1 trong 34 tỉnh, thành phố trực thuộc Trung ương, ngày tháng năm và giờ rồi nhấn nút Xem.'}
          </p>
        </div>

        {/* Quick Search 34 Provinces/Cities */}
        <div ref={searchContainerRef} className="relative w-full md:w-84">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            id="location-quick-search"
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => searchQuery.trim() && setIsSearchOpen(true)}
            placeholder={
              isEn
                ? 'Search 34 provinces/cities (e.g. Da Nang, Ca Mau)...'
                : 'Tìm nhanh 34 tỉnh/TP (vd: Đà Nẵng, Phú Quốc, Bình Dương)...'
            }
            className="w-full rounded-xl bg-slate-50 border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors font-medium"
          />

          {isSearchOpen && (
            <div className="absolute top-full left-0 right-0 mt-1.5 rounded-xl bg-white border border-slate-200 shadow-lg z-50 max-h-64 overflow-y-auto divide-y divide-slate-100">
              {searchResults.length > 0 ? (
                searchResults.map((prov) => (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => handleSelectSearchResult(prov)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span className="font-mono text-slate-500">{prov.order}.</span>
                        <span className="truncate">{isEn ? prov.nameEn : prov.name}</span>
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {isEn ? prov.mergedFromEn : prov.mergedFromVi}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-3.5 py-3 text-xs text-slate-500">
                  {isEn ? 'No matching province or city found.' : 'Không tìm thấy tỉnh hoặc thành phố phù hợp.'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Row 1: Exact Ordered 34 Provinces / Cities Selector (1–34) + Merger Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-5">
          <label htmlFor="select-province" className="block text-xs font-semibold text-slate-700 mb-1.5">
            {isEn ? 'Province / City (1–34 Official List)' : 'Tỉnh / Thành phố (Danh sách chuẩn 1–34)'}
          </label>
          <select
            id="select-province"
            value={draftProvince.id}
            onChange={(e) => handleProvinceSelectChange(e.target.value)}
            className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-xs text-slate-900 font-semibold focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
          >
            {VIETNAM_34_PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.order}. {isEn ? p.nameEn : p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">
              {isEn ? draftProvince.regionLabelEn : draftProvince.regionLabelVi}
            </p>
            <p className="text-[11px] text-slate-600 truncate mt-0.5">
              {isEn ? draftProvince.mergedFromEn : draftProvince.mergedFromVi}
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
            {draftProvince.lat.toFixed(2)}°N, {draftProvince.lng.toFixed(2)}°E
          </span>
        </div>
      </div>

      {/* Row 2: Day / Month / Year + Calendar + Hour + Prominent "Xem" Button */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-3 pt-1">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 flex-1">
          {/* Day */}
          <div>
            <label htmlFor="select-day" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isEn ? 'Day' : 'Ngày'}
            </label>
            <select
              id="select-day"
              value={day}
              onChange={(e) => handlePartDateChange(year, month, Number(e.target.value))}
              className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-xs text-slate-900 font-mono font-bold tabular-nums focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
            >
              {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {isEn ? `Day ${d}` : `Ngày ${d.toString().padStart(2, '0')}`}
                </option>
              ))}
            </select>
          </div>

          {/* Month */}
          <div>
            <label htmlFor="select-month" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isEn ? 'Month' : 'Tháng'}
            </label>
            <select
              id="select-month"
              value={month}
              onChange={(e) => handlePartDateChange(year, Number(e.target.value), day)}
              className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-xs text-slate-900 font-mono font-bold tabular-nums focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {isEn ? `Month ${m}` : `Tháng ${m.toString().padStart(2, '0')}`}
                </option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div>
            <label htmlFor="select-year" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isEn ? 'Year' : 'Năm'}
            </label>
            <select
              id="select-year"
              value={year}
              onChange={(e) => handlePartDateChange(Number(e.target.value), month, day)}
              className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-xs text-slate-900 font-mono font-bold tabular-nums focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
            >
              {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Calendar Picker Shortcut */}
          <div>
            <label
              htmlFor="weather-any-date-picker"
              className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              <span>{isEn ? 'Calendar' : 'Chọn lịch'}</span>
            </label>
            <input
              type="date"
              id="weather-any-date-picker"
              value={draftDate}
              onChange={(e) => {
                if (e.target.value) onChangeDate(e.target.value);
              }}
              className="w-full rounded-xl bg-slate-50 border border-slate-300 px-2.5 py-2 text-xs text-slate-900 font-mono font-semibold focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
            />
          </div>

          {/* Hour */}
          <div className="col-span-2 sm:col-span-1">
            <label
              htmlFor="select-hour"
              className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1"
            >
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              <span>{isEn ? 'Hour' : 'Giờ'}</span>
            </label>
            <select
              id="select-hour"
              value={draftHour}
              onChange={(e) => onChangeHour(Number(e.target.value))}
              className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-xs text-blue-700 font-mono font-bold tabular-nums focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {h.toString().padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* View ("Xem") Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          {hasPendingChanges && (
            <span className="text-xs font-medium text-amber-700 whitespace-nowrap">
              {isEn ? 'Filters changed — click View' : 'Đã đổi lựa chọn — nhấn Xem'}
            </span>
          )}
          <button
            type="button"
            id="btn-view-forecast"
            onClick={onViewForecast}
            className={`inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
              hasPendingChanges
                ? 'bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-blue-600/25'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {hasPendingChanges ? <Eye className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            <span>{isEn ? 'View Forecast' : 'Xem'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
