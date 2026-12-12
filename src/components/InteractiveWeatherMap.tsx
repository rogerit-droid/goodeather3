import React, { useState } from 'react';
import { StationForecast, DayForecast, Language } from '../types';
import { 
  Layers, 
  Wind, 
  Droplets, 
  Navigation,
  Info,
  Thermometer,
  CloudRain,
  Eye,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { UI_TEXT } from '../data/translations';
import { PROVINCES_34_MAP, SOVEREIGN_ARCHIPELAGOS, ProvinceMapItem } from '../data/vietnam34MapData';

interface InteractiveWeatherMapProps {
  forecast: DayForecast;
  selectedStation: StationForecast | null;
  onSelectStation: (station: StationForecast) => void;
  selectedProvinceId?: string;
  onSelectProvinceId?: (provinceId: string) => void;
  lang?: Language;
}

export const InteractiveWeatherMap: React.FC<InteractiveWeatherMapProps> = ({
  forecast,
  selectedStation,
  onSelectStation,
  selectedProvinceId,
  onSelectProvinceId,
  lang = 'vi'
}) => {
  const [showRadar, setShowRadar] = useState(true);
  const [showWind, setShowWind] = useState(false);
  const [showSatellite, setShowSatellite] = useState(false);
  const [showWeatherBadges, setShowWeatherBadges] = useState(true);
  const [hoveredProvince, setHoveredProvince] = useState<ProvinceMapItem | null>(null);
  const [regionFilter, setRegionFilter] = useState<'all' | 'north' | 'central' | 'south' | 'islands'>('all');

  const t = UI_TEXT[lang];

  // Helper to find matching weather station for a province
  const getStationForProvince = (provinceId: string): StationForecast | undefined => {
    return forecast.stations.find((st) => {
      if (st.id === provinceId) return true;
      if (provinceId === 'hanoi' && (st.id === 'hanoi' || st.id === 'haiphong')) return true;
      if (provinceId === 'hochiminh' && (st.id === 'hochiminh' || st.id === 'vungtau')) return true;
      if (provinceId === 'hue' || provinceId === 'thuathienhue') return st.id === 'hue';
      if (provinceId === 'lamdong' && st.id === 'dalat') return true;
      if (provinceId === 'khanhhoa' && st.id === 'nhatrang') return true;
      return false;
    }) || forecast.stations[0];
  };

  const handleProvinceClick = (province: ProvinceMapItem) => {
    if (onSelectProvinceId) {
      onSelectProvinceId(province.id);
    }
    const matchingStation = getStationForProvince(province.id);
    if (matchingStation) {
      onSelectStation(matchingStation);
    }
  };

  const isProvinceSelected = (provId: string) => {
    if (selectedProvinceId && selectedProvinceId === provId) return true;
    if (selectedStation) {
      if (selectedStation.id === provId) return true;
      if (provId === 'hanoi' && (selectedStation.id === 'hanoi' || selectedStation.id === 'haiphong')) return true;
      if (provId === 'hochiminh' && (selectedStation.id === 'hochiminh' || selectedStation.id === 'vungtau')) return true;
      if ((provId === 'hue' || provId === 'thuathienhue') && selectedStation.id === 'hue') return true;
      if (provId === 'lamdong' && selectedStation.id === 'dalat') return true;
      if (provId === 'khanhhoa' && selectedStation.id === 'nhatrang') return true;
    }
    return false;
  };

  const filteredProvinces = PROVINCES_34_MAP.filter((p) => {
    if (regionFilter === 'all') return true;
    return p.region === regionFilter;
  });

  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-lg animate-fade-in transition-all">
      
      {/* Top Graphic Header (Exact title from image.png) */}
      <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-5 py-4 text-center">
        <h2 className="text-base sm:text-xl font-black tracking-wide text-slate-950 uppercase drop-shadow-sm">
          {lang === 'vi' 
            ? 'BẢN ĐỒ 34 ĐƠN VỊ HÀNH CHÍNH CẤP TỈNH THÀNH VIỆT NAM' 
            : 'MAP OF 34 PROVINCIAL ADMINISTRATIVE UNITS OF VIETNAM'}
        </h2>
        <p className="text-xs font-medium text-slate-600 mt-0.5">
          {lang === 'vi' 
            ? 'Tra cứu thời tiết GoodEather | Số liệu tham khảo từ mô hình Open-Meteo & liên kết bản đồ thời tiết Windy' 
            : 'GoodEather weather lookup | Reference data from Open-Meteo models & Windy weather-map links'}
        </p>
      </div>

      {/* Map Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 backdrop-blur-sm">
        
        {/* Region Filter Buttons */}
        <div className="flex items-center rounded-lg bg-white p-0.5 border border-slate-300 shadow-xs">
          {(['all', 'north', 'central', 'south', 'islands'] as const).map((reg) => (
            <button
              key={reg}
              onClick={() => setRegionFilter(reg)}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                regionFilter === reg
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {t.regions[reg]}
            </button>
          ))}
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setShowWeatherBadges(!showWeatherBadges)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              showWeatherBadges
                ? 'bg-blue-50 border-blue-300 text-blue-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Bật/tắt nhiệt độ & thời tiết"
          >
            <Thermometer className="h-3.5 w-3.5 text-blue-600" />
            <span>{lang === 'vi' ? 'Thời Tiết (°C)' : 'Weather (°C)'}</span>
          </button>

          <button
            onClick={() => setShowRadar(!showRadar)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              showRadar
                ? 'bg-purple-50 border-purple-300 text-purple-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Vùng mây mưa phản hồi radar"
          >
            <Droplets className="h-3.5 w-3.5 text-purple-600" />
            <span>Radar</span>
          </button>

          <button
            onClick={() => setShowWind(!showWind)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              showWind
                ? 'bg-cyan-50 border-cyan-300 text-cyan-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Đường dòng vector gió"
          >
            <Wind className="h-3.5 w-3.5 text-cyan-600" />
            <span>{lang === 'vi' ? 'Gió' : 'Wind'}</span>
          </button>

          <button
            onClick={() => setShowSatellite(!showSatellite)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              showSatellite
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Ảnh mây đối lưu vệ tinh Himawari-9"
          >
            <Eye className="h-3.5 w-3.5 text-amber-600" />
            <span>{lang === 'vi' ? 'Mây Vệ Tinh' : 'Satellite IR'}</span>
          </button>
        </div>
      </div>

      {/* SVG Map Canvas Container with Pure White Background */}
      <div className="relative w-full overflow-x-auto bg-white flex justify-center p-2 sm:p-4 select-none">
        <svg
          viewBox="0 0 700 1200"
          className="w-full max-w-2xl h-auto transition-transform duration-300 drop-shadow-sm"
          style={{ minWidth: '450px' }}
        >
          <defs>
            {/* Wind Vector Markers */}
            <marker id="windArrowNeLight" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#0284c7" />
            </marker>
            <marker id="windArrowSwLight" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#059669" />
            </marker>

            {/* Radar precipitation gradients */}
            <radialGradient id="rainCoreCentralLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#9333ea" stopOpacity="0.55" />
              <stop offset="60%" stopColor="#c084fc" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
            </radialGradient>
            
            <radialGradient id="rainCoreSouthLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ea580c" stopOpacity="0.5" />
              <stop offset="70%" stopColor="#f97316" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>

            {/* Satellite convective cloud gradient */}
            <radialGradient id="satelliteCloudLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#64748b" stopOpacity="0.45" />
              <stop offset="75%" stopColor="#94a3b8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Sea / Gulf Background Labeling */}
          <g opacity="0.85">
            <text x="440" y="270" fill="#0369a1" fontSize="13" fontWeight="800" letterSpacing="2" className="italic">
              {lang === 'vi' ? 'VỊNH BẮC BỘ' : 'GULF OF TONKIN'}
            </text>
            <text x="460" y="660" fill="#0369a1" fontSize="17" fontWeight="900" letterSpacing="4" className="italic">
              {lang === 'vi' ? 'BIỂN ĐÔNG' : 'EAST SEA (SOUTH CHINA SEA)'}
            </text>
            <text x="75" y="1035" fill="#0369a1" fontSize="12" fontWeight="800" letterSpacing="2" className="italic">
              {lang === 'vi' ? 'VỊNH THÁI LAN' : 'GULF OF THAILAND'}
            </text>
          </g>

          {/* Satellite Convective Cloud Layer */}
          {showSatellite && (
            <g className="transition-opacity duration-500">
              <ellipse cx="370" cy="500" rx="140" ry="75" fill="url(#satelliteCloudLight)" />
              <ellipse cx="460" cy="540" rx="110" ry="65" fill="url(#satelliteCloudLight)" />
              <ellipse cx="270" cy="980" rx="130" ry="60" fill="url(#satelliteCloudLight)" />
              <ellipse cx="220" cy="160" rx="95" ry="45" fill="url(#satelliteCloudLight)" />
              <text x="440" y="580" fill="#b91c1c" fontSize="10" fontWeight="700">
                {lang === 'vi' ? 'Xoáy Mây Đối Lưu Biển Đông' : 'Convective Cloud Cluster'}
              </text>
            </g>
          )}

          {/* Rainfall Radar Isohyet Contours */}
          {showRadar && (
            <g className="transition-opacity duration-500">
              {/* Central Vietnam Heavy Rain Zone */}
              <ellipse cx="360" cy="520" rx="90" ry="60" fill="url(#rainCoreCentralLight)" />
              <text x="320" y="470" fill="#7e22ce" fontSize="10" fontWeight="800">
                {lang === 'vi' ? 'Tâm Mưa: 180-260mm' : 'Core Rain: 180-260mm'}
              </text>
              {/* Southern Convective Rain Zone */}
              <ellipse cx="270" cy="990" rx="80" ry="50" fill="url(#rainCoreSouthLight)" />
              <text x="235" y="935" fill="#c2410c" fontSize="10" fontWeight="800">
                {lang === 'vi' ? 'Mưa Dông: 50-90mm' : 'Thunderstorms: 50-90mm'}
              </text>
            </g>
          )}

          {/* Wind Streamline Vectors */}
          {showWind && (
            <g className="transition-opacity duration-500">
              <path d="M 500 230 L 370 280" stroke="#0284c7" strokeWidth="2.5" markerEnd="url(#windArrowNeLight)" />
              <path d="M 520 320 L 390 370" stroke="#0284c7" strokeWidth="2.5" markerEnd="url(#windArrowNeLight)" />
              <path d="M 500 420 L 375 460" stroke="#0284c7" strokeWidth="2.5" markerEnd="url(#windArrowNeLight)" />
              <text x="470" y="275" fill="#0369a1" fontSize="10" fontWeight="700">
                {lang === 'vi' ? 'Gió Đông Bắc Cấp 5-6' : 'NE Monsoon F5-6'}
              </text>

              <path d="M 120 1080 L 220 1010" stroke="#059669" strokeWidth="2.5" markerEnd="url(#windArrowSwLight)" />
              <path d="M 150 1020 L 250 960" stroke="#059669" strokeWidth="2.5" markerEnd="url(#windArrowSwLight)" />
              <text x="130" y="1110" fill="#047857" fontSize="10" fontWeight="700">
                {lang === 'vi' ? 'Gió Tây Nam Cấp 4-5' : 'SW Monsoon F4-5'}
              </text>
            </g>
          )}

          {/* 34 ADMINISTRATIVE PROVINCE POLYGONS */}
          <g id="provinces-layer">
            {filteredProvinces.map((prov) => {
              const selected = isProvinceSelected(prov.id);
              const isHovered = hoveredProvince?.id === prov.id;

              return (
                <g 
                  key={prov.id}
                  className="cursor-pointer transition-all duration-150"
                  onClick={() => handleProvinceClick(prov)}
                  onMouseEnter={() => setHoveredProvince(prov)}
                  onMouseLeave={() => setHoveredProvince(null)}
                >
                  {/* Province Path Polygon */}
                  <path
                    d={prov.path}
                    fill={prov.color}
                    stroke={selected ? '#2563eb' : '#ffffff'}
                    strokeWidth={selected ? 3 : 1.5}
                    strokeLinejoin="round"
                    className={`transition-all duration-200 ${
                      isHovered ? 'filter brightness-110 drop-shadow-md' : ''
                    }`}
                  />

                  {/* Highlight outline glow if selected */}
                  {selected && (
                    <path
                      d={prov.path}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeDasharray="4,3"
                      className="animate-pulse"
                    />
                  )}

                  {/* Province Name Label */}
                  <text
                    x={prov.labelX}
                    y={prov.labelY}
                    fill={prov.textColor}
                    fontSize={prov.id === 'hanoi' || prov.id === 'hochiminh' ? '12' : '10'}
                    fontWeight="800"
                    textAnchor="middle"
                    className="pointer-events-none select-none tracking-tight drop-shadow-xs"
                    style={{ textShadow: prov.textColor === '#FFFFFF' ? '0 1px 2px rgba(0,0,0,0.5)' : 'none' }}
                  >
                    {prov.name}
                  </text>

                  {/* City Center Dots from Benchmark Map */}
                  {prov.cities.map((city, idx) => (
                    <g key={idx} transform={`translate(${city.x}, ${city.y})`} className="pointer-events-none">
                      {city.isRedStar ? (
                        // Capital Hanoi Red Star
                        <g transform="translate(-8, -8)">
                          <polygon 
                            points="8,1 10,6 15,6 11,9 13,15 8,11 3,15 5,9 1,6 6,6"
                            fill="#dc2626"
                            stroke="#ffffff"
                            strokeWidth="1"
                          />
                        </g>
                      ) : (
                        // Administrative Center Target Dot
                        <>
                          <circle r="4.5" fill="#000000" />
                          <circle r="3" fill="#ffffff" />
                          <circle r="1.5" fill="#000000" />
                        </>
                      )}

                      {/* City Name Label */}
                      <text
                        x="7"
                        y="3"
                        fill="#000000"
                        fontSize="8.5"
                        fontWeight={city.isCapital ? '800' : '600'}
                        className="select-none filter drop-shadow-xs"
                        style={{ textShadow: '0 0 3px #ffffff, 0 0 3px #ffffff' }}
                      >
                        {city.name}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })}
          </g>

          {/* SOVEREIGN ARCHIPELAGOS: HOÀNG SA & TRƯỜNG SA (IN SOVEREIGN RED) */}
          {/* Quần Đảo Hoàng Sa */}
          <g 
            className="cursor-pointer"
            onClick={() => {
              const hsStation = forecast.stations.find(s => s.id === 'hoangsa');
              if (hsStation) onSelectStation(hsStation);
            }}
          >
            {/* Surrounding Box */}
            <rect 
              x="525" 
              y="460" 
              width="155" 
              height="95" 
              rx="8" 
              fill="#fff1f2" 
              stroke="#e11d48" 
              strokeWidth="1.5" 
              strokeDasharray="4,2" 
            />
            <text x="602" y="478" fill="#be123c" fontSize="11" fontWeight="900" textAnchor="middle">
              {SOVEREIGN_ARCHIPELAGOS.hoangsa.name.toUpperCase()}
            </text>
            <text x="602" y="490" fill="#475569" fontSize="8" fontWeight="700" textAnchor="middle">
              (Việt Nam / Vietnam)
            </text>

            {/* Coral Islands & Reefs */}
            {SOVEREIGN_ARCHIPELAGOS.hoangsa.islands.map((isle, i) => (
              <g key={i}>
                <circle cx={isle.x} cy={isle.y} r={isle.r} fill="#dc2626" stroke="#ffffff" strokeWidth="1" />
                <text x={isle.x + isle.r + 2} y={isle.y + 3} fill="#0f172a" fontSize="7.5" fontWeight="700">
                  {isle.name}
                </text>
              </g>
            ))}
          </g>

          {/* Quần Đảo Trường Sa */}
          <g 
            className="cursor-pointer"
            onClick={() => {
              const tsStation = forecast.stations.find(s => s.id === 'truongsa');
              if (tsStation) onSelectStation(tsStation);
            }}
          >
            {/* Surrounding Box */}
            <rect 
              x="525" 
              y="1005" 
              width="160" 
              height="115" 
              rx="8" 
              fill="#fff1f2" 
              stroke="#e11d48" 
              strokeWidth="1.5" 
              strokeDasharray="4,2" 
            />
            <text x="605" y="1025" fill="#be123c" fontSize="11" fontWeight="900" textAnchor="middle">
              {SOVEREIGN_ARCHIPELAGOS.truongsa.name.toUpperCase()}
            </text>
            <text x="605" y="1038" fill="#475569" fontSize="8" fontWeight="700" textAnchor="middle">
              (Việt Nam / Vietnam)
            </text>

            {/* Coral Islands & Reefs */}
            {SOVEREIGN_ARCHIPELAGOS.truongsa.islands.map((isle, i) => (
              <g key={i}>
                <circle cx={isle.x} cy={isle.y} r={isle.r} fill="#dc2626" stroke="#ffffff" strokeWidth="1" />
                <text x={isle.x + isle.r + 2} y={isle.y + 3} fill="#0f172a" fontSize="7.5" fontWeight="700">
                  {isle.name}
                </text>
              </g>
            ))}
          </g>

          {/* Weather Badges Overlay (°C & Weather summary on key provinces) */}
          {showWeatherBadges && (
            <g className="pointer-events-none transition-opacity duration-300">
              {PROVINCES_34_MAP.filter((_, idx) => idx % 2 === 0).map((prov) => {
                const st = getStationForProvince(prov.id);
                if (!st) return null;
                return (
                  <g key={`badge-${prov.id}`} transform={`translate(${prov.labelX - 22}, ${prov.labelY + 12})`}>
                    <rect
                      width="44"
                      height="16"
                      rx="4"
                      fill="#ffffff"
                      stroke="#94a3b8"
                      strokeWidth="0.8"
                      className="shadow-xs"
                    />
                    <text
                      x="22"
                      y="11.5"
                      fill="#0f172a"
                      fontSize="9"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {st.tempMax}°C {st.rainMm24h > 50 ? '🌧️' : '⛅'}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Hover Tooltip Overlay in Clean Light Theme */}
        {hoveredProvince && (() => {
          const st = getStationForProvince(hoveredProvince.id);
          return (
            <div 
              className="absolute z-20 pointer-events-none rounded-xl border border-slate-300 bg-white/95 p-3.5 shadow-2xl backdrop-blur-md text-xs text-slate-900 max-w-xs transition-all"
              style={{
                left: `${Math.min(hoveredProvince.labelX / 7.0, 55)}%`,
                top: `${Math.min(hoveredProvince.labelY / 12.0, 70)}%`
              }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1.5 mb-2">
                <div>
                  <span className="font-extrabold text-slate-950 text-sm">
                    {hoveredProvince.name}
                  </span>
                  <span className="block text-[11px] text-slate-500 font-medium">
                    Trung tâm: {hoveredProvince.capitalCity}
                  </span>
                </div>
                <span 
                  className="rounded px-2 py-0.5 text-[10px] font-bold text-white shadow-xs"
                  style={{ backgroundColor: hoveredProvince.color }}
                >
                  {hoveredProvince.region.toUpperCase()}
                </span>
              </div>

              {st && (
                <div className="space-y-1.5">
                  <p className="flex justify-between">
                    <span className="text-slate-600">{t.metrics.tempRange}:</span>
                    <span className="font-bold text-slate-900">{st.tempMin}°C - {st.tempMax}°C</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-600">{t.metrics.rainfall24h}:</span>
                    <span className="font-bold text-purple-700">{st.rainMm24h} mm ({st.pop}% xác suất)</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-600">{t.metrics.wind}:</span>
                    <span className="font-semibold text-sky-700">{st.windDirection} {st.windSpeedKmh}km/h</span>
                  </p>
                  <div className="pt-1.5 border-t border-slate-200 text-[11px] text-blue-700 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span>Hệ thống đã tải dữ liệu 34 tỉnh, thành phố sau sáp nhập</span>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Map Legend Overlay in Light Theme */}
        <div className="absolute bottom-4 left-4 rounded-xl border border-slate-200 bg-white/95 p-3 backdrop-blur-md text-[11px] space-y-1.5 shadow-md max-w-[210px]">
          <p className="font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-200 pb-1">
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>Màu Sắc 34 Tỉnh Thành</span>
          </p>
          <div className="grid grid-cols-2 gap-1 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: '#F5A623' }} />
              <span className="text-slate-700">Vàng Cam</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: '#FF5722' }} />
              <span className="text-slate-700">Cam Đỏ</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: '#00BCD4' }} />
              <span className="text-slate-700">Xanh Lơ</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: '#1565C0' }} />
              <span className="text-slate-700">Xanh Lam</span>
            </div>
            <div className="flex items-center gap-1.5 col-span-2">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: '#DC2626' }} />
              <span className="text-slate-700 font-bold">Hoàng Sa & Trường Sa</span>
            </div>
          </div>
        </div>

        {/* Selected Notification Prompt */}
        <div className="absolute top-4 right-4 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs text-slate-700 flex items-center gap-2 shadow-md backdrop-blur-sm">
          <Info className="h-4 w-4 text-blue-600 shrink-0" />
          <span className="font-medium">
            {lang === 'vi' 
              ? 'Nhấp trực tiếp vào bất kỳ tỉnh thành nào để mở dự báo chi tiết' 
              : 'Click any province on the map to inspect full forecast'}
          </span>
        </div>

      </div>

      {/* Footer Banner of Map */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-center text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <span>34 Đơn vị Hành chính Cấp Tỉnh Thành (Tích hợp Hoàng Sa & Trường Sa)</span>
        <span className="font-semibold text-slate-800">Bản quyền thiết kế đồ họa: Roger Chen</span>
      </div>

    </div>
  );
};
