import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Wind,
  CloudRain,
  MapPin,
  ExternalLink,
  Layers,
  Radio,
  Satellite,
  Mountain,
  Map as MapIcon,
  Thermometer
} from 'lucide-react';
import { VIETNAM_34_PROVINCES, Province34 } from '../data/provinces34';
import { DayForecast, StationForecast, Language } from '../types';

const GIBS_WMS_URL = 'https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi';

type BaseStyle = 'satellite' | 'terrain' | 'clean' | 'streets';
type ProvinceMetric = 'temp' | 'rain' | 'wind';

export interface ProvinceLiveItem {
  tempC: number | null;
  tempMin: number | null;
  tempMax: number | null;
  rainMm: number;
  rainSum24h: number;
  rainProb: number | null;
  windKmh: number | null;
  windMaxKmh: number | null;
  windDirDeg: number | null;
  windGustKmh: number | null;
  windGustMaxKmh: number | null;
  pressureHpa: number | null;
  humidity: number | null;
  weatherCodeWmo: number | null;
}

export interface EastSeaWindVector {
  id: string;
  labelVi: string;
  labelEn: string;
  lat: number;
  lng: number;
  windKmh: number | null;
  windDirDeg: number | null;
  windGustKmh: number | null;
  pressureHpa: number | null;
}

interface LiveWindyWeatherMapProps {
  forecast: DayForecast;
  selectedProvince: Province34;
  dateStr: string;
  provincesLive?: Record<string, ProvinceLiveItem> | null;
  eastSeaWindGrid?: EastSeaWindVector[] | null;
  onSelectProvince: (prov: Province34) => void;
  lang: Language;
}

function getProvinceBadgeTelemetry(
  forecast: DayForecast,
  prov: Province34,
  provincesLive?: Record<string, ProvinceLiveItem> | null
): { temp: number; tempMin: number; tempMax: number; rain24h: number; windKmh: number; beaufort: number; isLive: boolean } {
  const live = provincesLive?.[prov.id];
  if (live && typeof live.tempC === 'number') {
    const windKmh = live.windKmh ?? 12;
    const beaufort =
      windKmh <= 5 ? 1 : windKmh <= 11 ? 2 : windKmh <= 19 ? 3 : windKmh <= 28 ? 4 : windKmh <= 38 ? 5 : windKmh <= 49 ? 6 : windKmh <= 61 ? 7 : 8;
    return {
      temp: Math.round(live.tempC * 10) / 10,
      tempMin: live.tempMin ?? Math.round(live.tempC - 3),
      tempMax: live.tempMax ?? Math.round(live.tempC + 3),
      rain24h: live.rainSum24h ?? 0,
      windKmh,
      beaufort,
      isLive: true
    };
  }

  const match: StationForecast | undefined =
    forecast.stations.find(
      (s) =>
        s.id.toLowerCase() === prov.id.toLowerCase() ||
        s.province.toLowerCase().includes(prov.shortName.toLowerCase()) ||
        prov.shortName.toLowerCase().includes(s.name.toLowerCase())
    ) ||
    forecast.stations.find((s) => s.macroRegion === prov.region) ||
    forecast.stations[0];

  const latOffset = Math.round((21.0 - prov.lat) * 0.25);
  const elevOffset = prov.elevationM > 400 ? -Math.min(5, Math.round(prov.elevationM / 300)) : 0;
  const temp = Math.round(((match?.tempMin ?? 22) + (match?.tempMax ?? 30)) / 2 + latOffset + elevOffset);
  const windKmh = match?.windSpeedKmh ?? 14;
  const beaufort =
    windKmh <= 5 ? 1 : windKmh <= 11 ? 2 : windKmh <= 19 ? 3 : windKmh <= 28 ? 4 : windKmh <= 38 ? 5 : windKmh <= 49 ? 6 : 7;

  return {
    temp,
    tempMin: match?.tempMin ?? temp - 3,
    tempMax: match?.tempMax ?? temp + 3,
    rain24h: match?.rainMm24h ?? 0,
    windKmh,
    beaufort,
    isLive: false
  };
}

function metricColor(metric: ProvinceMetric, temp: number, rain: number, wind: number): string {
  if (metric === 'rain') {
    if (rain > 50) return '#b91c1c';
    if (rain > 25) return '#7c3aed';
    if (rain > 10) return '#2563eb';
    if (rain > 1) return '#38bdf8';
    return '#bfdbfe';
  }
  if (metric === 'wind') {
    if (wind > 50) return '#b91c1c';
    if (wind > 38) return '#ea580c';
    if (wind > 25) return '#2563eb';
    if (wind > 12) return '#0891b2';
    return '#a5f3fc';
  }
  if (temp >= 35) return '#dc2626';
  if (temp >= 31) return '#f97316';
  if (temp >= 26) return '#f59e0b';
  if (temp >= 20) return '#10b981';
  if (temp >= 14) return '#0284c7';
  return '#1d4ed8';
}

export const LiveWindyWeatherMap: React.FC<LiveWindyWeatherMapProps> = ({
  forecast,
  selectedProvince,
  dateStr,
  provincesLive,
  eastSeaWindGrid,
  onSelectProvince,
  lang
}) => {
  const isEn = lang === 'en';
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
  const provincesGroupRef = useRef<L.LayerGroup | null>(null);
  const windGridGroupRef = useRef<L.LayerGroup | null>(null);

  const [baseStyle, setBaseStyle] = useState<BaseStyle>('satellite');
  const [provinceMetric, setProvinceMetric] = useState<ProvinceMetric>('temp');
  const [showProvinces, setShowProvinces] = useState(true);
  const [showRadar, setShowRadar] = useState(true);
  const [showWindField, setShowWindField] = useState(true);
  const [radarTimestampLabel, setRadarTimestampLabel] = useState<string | null>(null);

  const metricLegend: { color: string; label: string }[] =
    provinceMetric === 'rain'
      ? [
          { color: '#bfdbfe', label: '< 1 mm' },
          { color: '#38bdf8', label: '1–10 mm' },
          { color: '#2563eb', label: '10–25 mm' },
          { color: '#7c3aed', label: '25–50 mm' },
          { color: '#b91c1c', label: '> 50 mm' }
        ]
      : provinceMetric === 'wind'
      ? [
          { color: '#a5f3fc', label: '< 12 km/h' },
          { color: '#0891b2', label: '12–25 km/h' },
          { color: '#2563eb', label: '25–38 km/h' },
          { color: '#ea580c', label: '38–50 km/h' },
          { color: '#b91c1c', label: '> 50 km/h' }
        ]
      : [
          { color: '#1d4ed8', label: '< 14°C' },
          { color: '#0284c7', label: '14–20°C' },
          { color: '#10b981', label: '20–26°C' },
          { color: '#f59e0b', label: '26–31°C' },
          { color: '#f97316', label: '31–35°C' },
          { color: '#dc2626', label: '≥ 35°C' }
        ];

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [16.0, 108.2],
      zoom: 6,
      minZoom: 5,
      maxZoom: 14,
      zoomControl: true
    });

    const cleanTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    baseLayerRef.current = cleanTiles;
    provincesGroupRef.current = L.layerGroup().addTo(map);
    windGridGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      baseLayerRef.current = null;
      radarLayerRef.current = null;
      provincesGroupRef.current = null;
      windGridGroupRef.current = null;
    };
  }, []);

  // Base map: real NASA GIBS imagery (public domain) + clean/street map fallbacks.
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current);
      baseLayerRef.current = null;
    }

    let layer: L.TileLayer;
    if (baseStyle === 'satellite') {
      // Blue Marble is a satellite-derived global mosaic: stable, colourful, and always available.
      // VIIRS true-colour needs a daylight pass, so "latest" often renders near-black over Vietnam.
      layer = L.tileLayer.wms(GIBS_WMS_URL, {
        layers: 'BlueMarble_ShadedRelief_Bathymetry',
        format: 'image/jpeg',
        transparent: false,
        version: '1.1.1',
        attribution: 'Imagery: NASA EOSDIS GIBS / Blue Marble (public domain)'
      });
    } else if (baseStyle === 'terrain') {
      layer = L.tileLayer.wms(GIBS_WMS_URL, {
        layers: 'ASTER_GDEM_Greyscale_Shaded_Relief',
        format: 'image/jpeg',
        transparent: false,
        version: '1.1.1',
        attribution: 'Relief: NASA EOSDIS GIBS / ASTER GDEM (public domain)'
      });
    } else if (baseStyle === 'streets') {
      layer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      });
    } else {
      layer = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      });
    }

    layer.addTo(map);
    layer.bringToBack();
    baseLayerRef.current = layer;
  }, [baseStyle]);

  // Live RainViewer Radar Overlay (Free, no API key)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    let cancelled = false;

    if (!showRadar) {
      if (radarLayerRef.current) {
        map.removeLayer(radarLayerRef.current);
        radarLayerRef.current = null;
      }
      return;
    }

    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !mapInstanceRef.current) return;
        const pastFrames = data?.radar?.past;
        const host = data?.host || 'https://tilecache.rainviewer.com';
        if (Array.isArray(pastFrames) && pastFrames.length > 0) {
          const latest = pastFrames[pastFrames.length - 1];
          const tileUrl = `${host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`;
          if (radarLayerRef.current) {
            map.removeLayer(radarLayerRef.current);
          }
          radarLayerRef.current = L.tileLayer(tileUrl, {
            opacity: 0.58,
            zIndex: 200
          }).addTo(map);
          const dt = new Date(latest.time * 1000);
          setRadarTimestampLabel(
            dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          );
        }
      })
      .catch(() => {
        // Silent graceful skip if offline
      });

    return () => {
      cancelled = true;
    };
  }, [showRadar, baseStyle]);

  // Render 34 Provinces + Hoàng Sa & Trường Sa markers using REAL Open-Meteo ECMWF/GFS data
  useEffect(() => {
    const group = provincesGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (!showProvinces) return;

    VIETNAM_34_PROVINCES.forEach((prov) => {
      const { temp, tempMin, tempMax, rain24h, windKmh, beaufort, isLive } = getProvinceBadgeTelemetry(
        forecast,
        prov,
        provincesLive
      );
      const isSelected = prov.id === selectedProvince.id;
      const color = metricColor(provinceMetric, temp, rain24h, windKmh);

      // Choropleth disc around each province centre: a switchable data surface for the 34-unit layer.
      const disc = L.circle([prov.lat, prov.lng], {
        radius: 24000,
        stroke: false,
        fillColor: color,
        fillOpacity: 0.38,
        interactive: true
      }).addTo(group);
      disc.bindTooltip(
        `<div style="font-size:11px;line-height:1.45">
          <strong>${isEn ? prov.nameEn : prov.name}</strong><br/>
          ${isEn ? 'Temp' : 'Nhiệt độ'}: <b>${temp}°C</b> · ${isEn ? 'Rain 24h' : 'Mưa 24h'}: <b>${rain24h} mm</b><br/>
          ${isEn ? 'Wind' : 'Gió'}: <b>${windKmh} km/h</b>
        </div>`,
        { direction: 'top', offset: [0, -6] }
      );
      disc.on('click', () => {
        onSelectProvince(prov);
      });

      const metricValue =
        provinceMetric === 'rain' ? `${rain24h}mm` : provinceMetric === 'wind' ? `${windKmh}` : `${temp}°`;

      const badgeHtml = `
        <div style="
          display:inline-flex;
          align-items:center;
          gap:4px;
          padding:2px 6px;
          border-radius:8px;
          background:${isSelected ? '#1d4ed8' : 'rgba(255,255,255,0.95)'};
          color:${isSelected ? '#ffffff' : '#0f172a'};
          border:1px solid ${isSelected ? '#1e40af' : '#cbd5e1'};
          box-shadow:0 2px 6px rgba(15,23,42,0.12);
          font-family:Inter,system-ui,sans-serif;
          font-size:11px;
          font-weight:700;
          white-space:nowrap;
          cursor:pointer;
        ">
          <span>${prov.shortName}</span>
          <span style="font-family:monospace;color:${isSelected ? '#dbeafe' : '#2563eb'};">${metricValue}</span>
        </div>
      `;

      const icon = L.divIcon({
        html: badgeHtml,
        className: 'goodeather-province-marker',
        iconSize: [0, 0],
        iconAnchor: [35, 12]
      });

      const marker = L.marker([prov.lat, prov.lng], { icon }).addTo(group);
      marker.bindTooltip(
        `<div style="font-size:12px;line-height:1.45">
          <strong>${isEn ? prov.nameEn : prov.name}</strong> ${isLive ? '<span style="color:#059669;font-size:10px">(ECMWF Live)</span>' : ''}<br/>
          ${isEn ? 'Temp' : 'Nhiệt độ'}: <b>${temp}°C</b> (${tempMin}°–${tempMax}°C)<br/>
          ${isEn ? 'Rain 24h' : 'Mưa 24h'}: <b>${rain24h} mm</b> · ${isEn ? 'Wind' : 'Gió'}: <b>${windKmh} km/h (F${beaufort})</b>
        </div>`,
        { direction: 'top', offset: [0, -10] }
      );
      marker.on('click', () => {
        onSelectProvince(prov);
      });
    });

    // Sovereign Archipelagos: Hoàng Sa & Trường Sa
    const islands: { name: string; lat: number; lng: number; targetId: string }[] = [
      { name: isEn ? 'Paracel Islands (Da Nang)' : 'Quần đảo Hoàng Sa (Đà Nẵng)', lat: 16.5, lng: 112.0, targetId: 'danang' },
      { name: isEn ? 'Spratly Islands (Khanh Hoa)' : 'Quần đảo Trường Sa (Khánh Hòa)', lat: 10.4, lng: 114.2, targetId: 'khanhhoa' }
    ];

    islands.forEach((isl) => {
      const icon = L.divIcon({
        html: `<div style="
          padding:2px 7px;
          border-radius:6px;
          background:#fff1f2;
          color:#be123c;
          border:1px dashed #e11d48;
          font-size:10px;
          font-weight:800;
          white-space:nowrap;
        ">${isl.name}</div>`,
        className: 'goodeather-island-marker',
        iconSize: [0, 0]
      });
      const m = L.marker([isl.lat, isl.lng], { icon }).addTo(group);
      m.on('click', () => {
        const p = VIETNAM_34_PROVINCES.find((item) => item.id === isl.targetId);
        if (p) onSelectProvince(p);
      });
    });
  }, [forecast, provincesLive, selectedProvince.id, showProvinces, isEn, onSelectProvince, baseStyle, provinceMetric]);

  // Render REAL Open-Meteo ECMWF Wind Vector Field across Vietnam & East Sea
  useEffect(() => {
    const group = windGridGroupRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showWindField) return;

    const liveGrid = eastSeaWindGrid && eastSeaWindGrid.length > 0 ? eastSeaWindGrid : [];
    liveGrid.forEach((pt) => {
      if (typeof pt.windDirDeg !== 'number' || typeof pt.windKmh !== 'number') return;
      // Meteorological wind direction is "from", arrow points toward flow direction (+180 deg)
      const flowDeg = (pt.windDirDeg + 180) % 360;
      const color = pt.windKmh >= 35 ? '#dc2626' : pt.windKmh >= 24 ? '#1d4ed8' : '#0284c7';
      const label = `${isEn ? pt.labelEn : pt.labelVi}: ${pt.windKmh} km/h (${pt.windDirDeg}°)`;

      const icon = L.divIcon({
        html: `<div title="${label}" style="transform:rotate(${flowDeg}deg);width:22px;height:22px;display:flex;align-items:center;justify-content:center;opacity:0.9;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"></line>
            <polyline points="6 11 12 5 18 11"></polyline>
          </svg>
        </div>`,
        className: 'goodeather-wind-arrow',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      L.marker([pt.lat, pt.lng], { icon })
        .bindTooltip(`<span style="font-size:11px;font-weight:700">${label}</span>`)
        .addTo(group);
    });
  }, [showWindField, eastSeaWindGrid, isEn, baseStyle]);

  const googleMapsProvinceUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${selectedProvince.name}, Việt Nam`
  )}`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {/* Header & Layer Controls */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-950 flex items-center gap-2">
            <Radio className="h-4 w-4 text-blue-600" />
            <span>
              {isEn
                ? 'Satellite, Terrain & Rain Radar Map (NASA GIBS / Open-Meteo / RainViewer)'
                : 'Bản Đồ Vệ Tinh, Địa Hình & Radar Mưa (NASA GIBS / Open-Meteo / RainViewer)'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {provincesLive && Object.keys(provincesLive).length > 0
              ? isEn
                ? `Live 34-province ECMWF/ERA5 telemetry + RainViewer Radar (${dateStr})${radarTimestampLabel ? ` · Radar ${radarTimestampLabel}` : ''}`
                : `Nhiệt độ & gió tham khảo 34 tỉnh/TP (ECMWF/ERA5) + Radar RainViewer (${dateStr})${radarTimestampLabel ? ` · Radar ${radarTimestampLabel}` : ''}`
              : isEn
              ? `Seasonal S2S climatology (beyond 16-day NWP) + RainViewer Radar (${dateStr})`
              : `Khí hậu S2S (ngoài hạn 16 ngày NWP) + Radar RainViewer (${dateStr})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Imagery / base-map view modes */}
          <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white p-0.5">
            {(
              [
                { id: 'satellite' as const, vi: 'Vệ tinh', en: 'Satellite', Icon: Satellite },
                { id: 'terrain' as const, vi: 'Địa hình', en: 'Terrain', Icon: Mountain },
                { id: 'clean' as const, vi: 'Sạch', en: 'Clean', Icon: Layers },
                { id: 'streets' as const, vi: 'Đường phố', en: 'Streets', Icon: MapIcon }
              ]
            ).map(({ id, vi, en, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setBaseStyle(id)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  baseStyle === id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title={isEn ? en : vi}
              >
                <Icon className="h-3 w-3" />
                <span>{isEn ? en : vi}</span>
              </button>
            ))}
          </div>

          <>
              <button
                type="button"
                onClick={() => setShowProvinces((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  showProvinces ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{isEn ? '34 Provinces' : '34 Tỉnh/TP'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRadar((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  showRadar ? 'border-purple-300 bg-purple-50 text-purple-800' : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <CloudRain className="h-3.5 w-3.5" />
                <span>{isEn ? 'Live Radar' : 'Radar Mưa'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowWindField((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  showWindField ? 'border-cyan-300 bg-cyan-50 text-cyan-800' : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <Wind className="h-3.5 w-3.5" />
                <span>{isEn ? 'Wind Vectors' : 'Luồng gió tham khảo'}</span>
              </button>
          </>
        </div>
      </div>

      {/* Province surface metric switcher + legend */}
      {showProvinces && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <Thermometer className="h-3.5 w-3.5 text-slate-500" />
              {isEn ? 'Province surface:' : 'Màu 34 tỉnh:'}
            </span>
            <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white p-0.5">
              {(
                [
                  { id: 'temp' as const, vi: 'Nhiệt độ', en: 'Temperature' },
                  { id: 'rain' as const, vi: 'Mưa 24h', en: 'Rain 24h' },
                  { id: 'wind' as const, vi: 'Gió', en: 'Wind' }
                ]
              ).map(({ id, vi, en }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setProvinceMetric(id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    provinceMetric === id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {isEn ? en : vi}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-slate-500">
            {metricLegend.map((item) => (
              <span key={`${item.color}-${item.label}`} className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
            ))}
            <span className="hidden sm:inline text-slate-400">·</span>
            <span className="hidden sm:inline">
              {isEn ? 'Reference model values, not warnings' : 'Giá trị mô hình tham khảo, không phải cảnh báo'}
            </span>
          </div>
        </div>
      )}

      {/* Explicit Height Map Container */}
      <div className="relative w-full h-[540px] bg-slate-100">
        <div ref={mapContainerRef} className="w-full h-full z-10" />
      </div>

      {/* Footer Info & Direct Google Maps Link */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            {isEn ? 'Active Focus:' : 'Đang chọn:'}{' '}
            <strong className="text-slate-950">{isEn ? selectedProvince.nameEn : selectedProvince.name}</strong>
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-[11px] text-slate-500">
            {isEn
              ? 'Temperature and wind vectors are model references from Open-Meteo (ECMWF/GFS), not official forecasts. Open Windy for a visual weather map.'
              : 'Nhiệt độ và mũi tên gió là số liệu tham khảo từ mô hình Open-Meteo (ECMWF/GFS), không phải dự báo chính thức. Mở Windy để xem bản đồ thời tiết trực quan.'}
          </span>
        </div>

        <a
          href={googleMapsProvinceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800 hover:underline"
        >
          <span>{isEn ? 'Open in Google Maps' : 'Mở vị trí trên Google Maps'}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
};
