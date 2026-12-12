import React, { useState } from 'react';
import { StationForecast, DayForecast, Language } from '../types';
import { 
  Layers, 
  Droplets,
  Info,
  Thermometer,
  CheckCircle2,
  Mountain,
  Satellite,
  Map as MapIcon,
  Palette
} from 'lucide-react';
import { UI_TEXT } from '../data/translations';
import { PROVINCES_34_MAP, SOVEREIGN_ARCHIPELAGOS, ProvinceMapItem } from '../data/vietnam34MapData';
import { VIETNAM_34_PROVINCES } from '../data/provinces34';

type MapViewMode = 'admin' | 'satellite' | 'terrain' | 'rain' | 'temp';

const GIBS_SATELLITE_SNAPSHOT =
  'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi' +
  '?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap' +
  '&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg' +
  '&CRS=EPSG:4326&BBOX=7.2,101.95,24.15,112.45&WIDTH=700&HEIGHT=1200';

const ELEVATION_BY_ID = new Map(VIETNAM_34_PROVINCES.map((p) => [p.id, p.elevationM]));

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
  const [viewMode, setViewMode] = useState<MapViewMode>('admin');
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

  const provinceVisual = (prov: ProvinceMapItem) => {
    const station = getStationForProvince(prov.id);
    const temp = station?.tempMax ?? 28;
    const rain = station?.rainMm24h ?? 0;
    const elevation = ELEVATION_BY_ID.get(prov.id) ?? 0;

    if (viewMode === 'satellite') {
      return { fill: 'rgba(255,255,255,0.10)', text: '#FFFFFF', stroke: 'rgba(255,255,255,0.85)' };
    }
    if (viewMode === 'terrain') {
      const fill =
        elevation >= 1200
          ? '#8d6248'
          : elevation >= 700
          ? '#b98a5e'
          : elevation >= 300
          ? '#c9bd7c'
          : elevation >= 100
          ? '#9fc98a'
          : '#b9dfa6';
      return { fill, text: elevation >= 700 ? '#FFFFFF' : '#0f172a', stroke: 'rgba(255,255,255,0.85)' };
    }
    if (viewMode === 'rain') {
      const fill =
        rain >= 50 ? '#b91c1c' : rain >= 25 ? '#7c3aed' : rain >= 10 ? '#2563eb' : rain >= 1 ? '#60a5fa' : '#dbeafe';
      return { fill, text: rain >= 10 ? '#FFFFFF' : '#0f172a', stroke: 'rgba(255,255,255,0.9)' };
    }
    if (viewMode === 'temp') {
      const fill =
        temp >= 35
          ? '#dc2626'
          : temp >= 31
          ? '#f97316'
          : temp >= 26
          ? '#f59e0b'
          : temp >= 20
          ? '#10b981'
          : temp >= 14
          ? '#0284c7'
          : '#1d4ed8';
      return { fill, text: temp >= 31 || temp < 14 ? '#FFFFFF' : '#0f172a', stroke: 'rgba(255,255,255,0.9)' };
    }
    return { fill: prov.color, text: prov.textColor, stroke: '#ffffff' };
  };

  const isSatellite = viewMode === 'satellite';
  const seaLabelColor = isSatellite ? '#dbeafe' : '#0369a1';

  const viewModes: { id: MapViewMode; vi: string; en: string; Icon: typeof Layers }[] = [
    { id: 'admin', vi: 'Hành chính', en: 'Administrative', Icon: Palette },
    { id: 'satellite', vi: 'Vệ tinh', en: 'Satellite', Icon: Satellite },
    { id: 'terrain', vi: 'Địa hình', en: 'Terrain', Icon: Mountain },
    { id: 'rain', vi: 'Mưa 24h', en: 'Rain 24h', Icon: Droplets },
    { id: 'temp', vi: 'Nhiệt độ', en: 'Temperature', Icon: Thermometer }
  ];

  const legend: { color: string; label: string }[] = (() => {
    if (viewMode === 'satellite') {
      return [
        { color: '#1b3a2f', label: lang === 'vi' ? 'Ảnh NASA Blue Marble' : 'NASA Blue Marble imagery' },
        { color: '#ffffff', label: lang === 'vi' ? 'Ranh giới 34 tỉnh/TP' : '34-province boundary' },
        { color: '#fbbf24', label: lang === 'vi' ? 'Tỉnh đang chọn' : 'Selected province' }
      ];
    }
    if (viewMode === 'terrain') {
      return [
        { color: '#b9dfa6', label: '< 100 m' },
        { color: '#9fc98a', label: '100–300 m' },
        { color: '#c9bd7c', label: '300–700 m' },
        { color: '#b98a5e', label: '700–1200 m' },
        { color: '#8d6248', label: '> 1200 m' },
        { color: '#dc2626', label: lang === 'vi' ? 'Hoàng Sa & Trường Sa' : 'Paracel & Spratly' }
      ];
    }
    if (viewMode === 'rain') {
      return [
        { color: '#dbeafe', label: '< 1 mm' },
        { color: '#60a5fa', label: '1–10 mm' },
        { color: '#2563eb', label: '10–25 mm' },
        { color: '#7c3aed', label: '25–50 mm' },
        { color: '#b91c1c', label: '> 50 mm' }
      ];
    }
    if (viewMode === 'temp') {
      return [
        { color: '#1d4ed8', label: '< 14°C' },
        { color: '#0284c7', label: '14–20°C' },
        { color: '#10b981', label: '20–26°C' },
        { color: '#f59e0b', label: '26–31°C' },
        { color: '#f97316', label: '31–35°C' },
        { color: '#dc2626', label: '≥ 35°C' }
      ];
    }
    return [
      { color: '#F5A623', label: lang === 'vi' ? 'Vàng cam' : 'Amber' },
      { color: '#FF5722', label: lang === 'vi' ? 'Cam đỏ' : 'Orange red' },
      { color: '#00BCD4', label: lang === 'vi' ? 'Xanh lơ' : 'Cyan' },
      { color: '#1565C0', label: lang === 'vi' ? 'Xanh lam' : 'Royal blue' },
      { color: '#DC2626', label: lang === 'vi' ? 'Hoàng Sa & Trường Sa' : 'Paracel & Spratly' }
    ];
  })();

  const legendTitle =
    viewMode === 'satellite'
      ? lang === 'vi' ? 'Ảnh vệ tinh & ranh giới' : 'Satellite imagery & boundaries'
      : viewMode === 'terrain'
      ? lang === 'vi' ? 'Độ cao địa hình (m)' : 'Terrain elevation (m)'
      : viewMode === 'rain'
      ? lang === 'vi' ? 'Mưa 24 giờ (mm)' : '24-hour rainfall (mm)'
      : viewMode === 'temp'
      ? lang === 'vi' ? 'Nhiệt độ cao nhất (°C)' : 'Daily maximum temperature (°C)'
      : lang === 'vi' ? 'Màu sắc 34 tỉnh thành' : '34-province colour key';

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
            ? 'Tra cứu thời tiết GoodEather | Ranh giới 34 tỉnh/TP · nền ảnh vệ tinh NASA GIBS · số liệu tham khảo Open-Meteo' 
            : 'GoodEather weather lookup | 34-province boundaries · NASA GIBS satellite imagery · Open-Meteo reference data'}
        </p>
      </div>

      {/* Map Control Toolbar */}
      <div className="space-y-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              <Layers className="h-3.5 w-3.5" />
              {lang === 'vi' ? 'Chế độ xem' : 'View mode'}
            </span>
            <div className="flex flex-wrap items-center rounded-lg border border-slate-300 bg-white p-0.5 shadow-xs">
              {viewModes.map(({ id, vi, en, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                  title={lang === 'vi' ? vi : en}
                >
                  <Icon className="h-3 w-3" />
                  <span>{lang === 'vi' ? vi : en}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowWeatherBadges(!showWeatherBadges)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              showWeatherBadges
                ? 'bg-blue-50 border-blue-300 text-blue-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title={lang === 'vi' ? 'Bật/tắt nhãn nhiệt độ' : 'Toggle temperature badges'}
          >
            <Thermometer className="h-3.5 w-3.5 text-blue-600" />
            <span>{lang === 'vi' ? 'Nhãn nhiệt độ' : 'Temp badges'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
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

          <span className="text-[10px] font-medium text-slate-500">
            {lang === 'vi'
              ? 'Bấm vào tỉnh để mở dự báo · di chuột để xem số liệu'
              : 'Click a province to open its forecast · hover for details'}
          </span>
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
            {/* Sea / land background gradients */}
            <linearGradient id="seaBase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fbff" />
              <stop offset="100%" stopColor="#e3f0fa" />
            </linearGradient>
            <linearGradient id="seaSatellite" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a1b2e" />
              <stop offset="100%" stopColor="#123a57" />
            </linearGradient>

            {/* Grain texture used by the terrain view */}
            <filter id="terrainGrain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <pattern id="landGrain" patternUnits="userSpaceOnUse" width="90" height="90">
              <rect width="90" height="90" fill="#ffffff" />
              <rect width="90" height="90" filter="url(#terrainGrain)" opacity="0.55" />
            </pattern>

            <clipPath id="mapClip">
              <rect x="0" y="0" width="700" height="1200" rx="6" />
            </clipPath>
          </defs>

          <g clipPath="url(#mapClip)">
            {/* Background: live NASA GIBS imagery in satellite mode, clean chart elsewhere */}
            <rect width="700" height="1200" fill={isSatellite ? 'url(#seaSatellite)' : 'url(#seaBase)'} />
            {isSatellite && (
              <>
                <image
                  href={GIBS_SATELLITE_SNAPSHOT}
                  x="0"
                  y="0"
                  width="700"
                  height="1200"
                  preserveAspectRatio="xMidYMid slice"
                  opacity="0.92"
                />
                <rect width="700" height="1200" fill="#07131f" opacity="0.16" />
              </>
            )}

            {/* Sea / Gulf Background Labeling */}
            <g opacity="0.85">
              <text x="440" y="270" fill={seaLabelColor} fontSize="13" fontWeight="800" letterSpacing="2" className="italic">
                {lang === 'vi' ? 'VỊNH BẮC BỘ' : 'GULF OF TONKIN'}
              </text>
              <text x="460" y="660" fill={seaLabelColor} fontSize="17" fontWeight="900" letterSpacing="4" className="italic">
                {lang === 'vi' ? 'BIỂN ĐÔNG' : 'EAST SEA (SOUTH CHINA SEA)'}
              </text>
              <text x="75" y="1035" fill={seaLabelColor} fontSize="12" fontWeight="800" letterSpacing="2" className="italic">
                {lang === 'vi' ? 'VỊNH THÁI LAN' : 'GULF OF THAILAND'}
              </text>
            </g>

            {/* 34 ADMINISTRATIVE PROVINCE POLYGONS */}
            <g id="provinces-layer">
              {filteredProvinces.map((prov) => {
                const selected = isProvinceSelected(prov.id);
                const isHovered = hoveredProvince?.id === prov.id;
                const visual = provinceVisual(prov);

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
                      fill={visual.fill}
                      stroke={selected ? '#fbbf24' : visual.stroke}
                      strokeWidth={selected ? 3 : 1.5}
                      strokeLinejoin="round"
                      className={`transition-all duration-200 ${
                        isHovered ? 'filter brightness-110 drop-shadow-md' : ''
                      }`}
                    />

                    {/* Terrain relief grain clipped to the province shape */}
                    {viewMode === 'terrain' && (
                      <path
                        d={prov.path}
                        fill="url(#landGrain)"
                        opacity="0.35"
                        style={{ mixBlendMode: 'multiply' }}
                        className="pointer-events-none"
                      />
                    )}

                    {/* Highlight outline glow if selected */}
                    {selected && (
                      <path
                        d={prov.path}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2"
                        strokeDasharray="4,3"
                        className="animate-pulse"
                      />
                    )}

                    {/* Province Name Label */}
                    <text
                      x={prov.labelX}
                      y={prov.labelY}
                      fill={visual.text}
                      fontSize={prov.id === 'hanoi' || prov.id === 'hochiminh' ? '12' : '10'}
                      fontWeight="800"
                      textAnchor="middle"
                      className="pointer-events-none select-none tracking-tight drop-shadow-xs"
                      style={{ textShadow: visual.text === '#FFFFFF' ? '0 1px 2px rgba(0,0,0,0.55)' : 'none' }}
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
                        fill={isSatellite ? '#f8fafc' : '#000000'}
                        fontSize="8.5"
                        fontWeight={city.isCapital ? '800' : '600'}
                        className="select-none filter drop-shadow-xs"
                        style={{ textShadow: isSatellite ? '0 0 3px #0f172a, 0 0 3px #0f172a' : '0 0 3px #ffffff, 0 0 3px #ffffff' }}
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
          </g>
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

        {/* Map Legend Overlay — changes with the active view mode */}
        <div className="absolute bottom-4 left-4 rounded-xl border border-slate-200 bg-white/95 p-3 backdrop-blur-md text-[11px] space-y-1.5 shadow-md max-w-[230px]">
          <p className="font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-200 pb-1">
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>{legendTitle}</span>
          </p>
          <div className="grid grid-cols-2 gap-1 text-[10px]">
            {legend.map((item) => (
              <div key={`${item.color}-${item.label}`} className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs border border-slate-300" style={{ backgroundColor: item.color }} />
                <span className="text-slate-700">{item.label}</span>
              </div>
            ))}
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
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <span>
          {lang === 'vi'
            ? '34 đơn vị hành chính cấp tỉnh (tích hợp Hoàng Sa & Trường Sa) · nền ảnh vệ tinh NASA GIBS / Blue Marble (public domain)'
            : '34 provincial administrative units (incl. Paracel & Spratly) · NASA GIBS / Blue Marble satellite backdrop (public domain)'}
        </span>
        <span className="font-semibold text-slate-800">
          {lang === 'vi' ? 'Bản quyền thiết kế đồ họa: Roger Chen' : 'Graphic design: Roger Chen'}
        </span>
      </div>

    </div>
  );
};
