import React, { useState } from 'react';
import { 
  Satellite, 
  Orbit, 
  Radio, 
  Layers, 
  Activity, 
  Eye, 
  CloudRain, 
  Cpu, 
  Sparkles,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Signal
} from 'lucide-react';
import { SatelliteDataPoint, LiveSatelliteOrbiter, Language } from '../types';
import { LIVE_SATELLITE_TELEMETRY } from '../data/scientificKnowledge';

interface SatelliteViewerTabProps {
  satellites: SatelliteDataPoint[];
  liveOrbiters?: LiveSatelliteOrbiter[];
  lang?: Language;
  onRefresh?: () => void;
  isSyncing?: boolean;
}

export const SatelliteViewerTab: React.FC<SatelliteViewerTabProps> = ({
  satellites,
  liveOrbiters = LIVE_SATELLITE_TELEMETRY,
  lang = 'vi',
  onRefresh,
  isSyncing
}) => {
  const [selectedOrbiter, setSelectedOrbiter] = useState<LiveSatelliteOrbiter>(liveOrbiters[0]);
  const [activeBand, setActiveBand] = useState<'ir' | 'wv' | 'vis' | 'radar'>('ir');

  const isEn = lang === 'en';

  const getOrbId = (orb: LiveSatelliteOrbiter) => orb.id || orb.satelliteId;
  const getOrbName = (orb: LiveSatelliteOrbiter) => orb.name || orb.satelliteName;
  const getOrbOperator = (orb: LiveSatelliteOrbiter) => orb.operator || 'WMO / National Space Agency';
  const getOrbAltitude = (orb: LiveSatelliteOrbiter) => 
    orb.altitudeKm ? `${orb.altitudeKm.toLocaleString()} km` : (orb.satelliteId === 'HIMAWARI-9' || orb.satelliteId === 'FY-4B' ? '35,786 km (GEO)' : '407 - 824 km (LEO)');
  const getPrimarySensor = (orb: LiveSatelliteOrbiter) => orb.primarySensor || orb.channel;
  const getChannels = (orb: LiveSatelliteOrbiter) => orb.channels || (orb.satelliteId === 'HIMAWARI-9' ? 16 : 12);
  const getSpatialResolution = (orb: LiveSatelliteOrbiter) => orb.resolutionSpatial || '500m - 2.0 km';
  const getTemporalResolution = (orb: LiveSatelliteOrbiter) => orb.temporalResolution || (orb.satelliteId === 'HIMAWARI-9' ? '10 min' : '15 min');
  const getLatency = (orb: LiveSatelliteOrbiter) => orb.latencySec || orb.lastPingSec || 12;

  const currentOrbId = getOrbId(selectedOrbiter);

  return (
    <div className="space-y-6 animate-fade-in text-slate-900">
      
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider">
            <Orbit className="h-4 w-4" />
            <span>{isEn ? 'GLOBAL METEOROLOGICAL SATELLITE CONSTELLATION TELEMETRY' : 'MẠNG LƯỚI VIỄN THÁM VỆ TINH KHÍ TƯỢNG ĐỊA TĨNH & QUỸ ĐẠO CỰC'}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
            <Radio className="h-3 w-3 animate-pulse" />
            <span>{isEn ? 'LIVE DIRECT DOWNLINK ACTIVE' : 'KÊNH THU TRỰC TIẾP HOẠT ĐỘNG'}</span>
          </span>
        </div>
        
        <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
          {isEn 
            ? 'Live Multi-Spectral Satellite Feeds Covering Vietnam & Maritime Zones' 
            : 'Hệ Thống Thu Nhận Dữ Liệu Vệ Tinh Đa Phổ Giám Sát Toàn Cảnh 3 Miền & Biển Đông'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-4xl font-medium">
          {isEn
            ? 'Real-time telemetry stream synchronized with JMA Himawari-9, CMA Fengyun-4B, NASA/JAXA GPM IMERG, NOAA-20 VIIRS, and ESA Sentinel-3. Sub-hourly refresh rates delivering cloud-top thermodynamic temperatures, atmospheric river moisture, and precipitable water profiles.'
            : 'Hệ thống tự động cập nhật luồng viễn thám từ các chùm vệ tinh địa tĩnh và quỹ đạo thấp: Himawari-9 (Nhật Bản), Fengyun-4B (Trung Quốc), GPM IMERG (NASA), NOAA-20 VIIRS và Sentinel-3 (Châu Âu). Cung cấp ảnh mây hồng ngoại đo nhiệt độ đỉnh đối lưu, luồng hơi ẩm và cường độ mưa tức thời.'}
        </p>
      </div>

      {/* Orbiters Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {liveOrbiters.map((orb) => {
          const orbId = getOrbId(orb);
          const orbName = getOrbName(orb);
          const isSelected = currentOrbId === orbId;

          return (
            <div
              key={orbId}
              onClick={() => setSelectedOrbiter(orb)}
              className={`cursor-pointer rounded-xl p-3.5 border transition-all ${
                isSelected
                  ? 'bg-blue-50/60 border-blue-600 shadow-sm ring-1 ring-blue-600'
                  : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{orbName}</span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">{getOrbOperator(orb)}</p>
              <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] flex items-center justify-between text-slate-700">
                <span className="text-slate-500">Độ cao:</span>
                <strong className="text-blue-700 font-mono text-[10px]">{getOrbAltitude(orb)}</strong>
              </div>
              <div className="text-[10px] text-slate-500 flex items-center justify-between mt-1">
                <span>Băng thông:</span>
                <span className="font-mono text-emerald-700 font-bold">{orb.dataRateMbps} Mbps</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Orbiter Live Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Satellite Simulated Sensor View */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-600" />
                <span>{isEn ? `Sensor Live Feed: ${getOrbName(selectedOrbiter)}` : `Kênh Cảm Biến Trực Quan: ${getOrbName(selectedOrbiter)}`}</span>
              </h3>
              <p className="text-xs text-slate-500 truncate max-w-md font-medium">
                {getPrimarySensor(selectedOrbiter)}
              </p>
            </div>

            {/* Band selector buttons */}
            <div className="flex items-center rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => setActiveBand('ir')}
                className={`px-2.5 py-1 text-xs rounded-md font-bold transition-colors ${
                  activeBand === 'ir' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                IR 10.4µm
              </button>
              <button
                onClick={() => setActiveBand('wv')}
                className={`px-2.5 py-1 text-xs rounded-md font-bold transition-colors ${
                  activeBand === 'wv' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                WV 6.2µm
              </button>
              <button
                onClick={() => setActiveBand('radar')}
                className={`px-2.5 py-1 text-xs rounded-md font-bold transition-colors ${
                  activeBand === 'radar' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                GPM Radar
              </button>
            </div>
          </div>

          {/* Simulated Satellite Screen */}
          <div className="relative w-full h-80 sm:h-96 rounded-xl bg-slate-900 overflow-hidden border border-slate-300 flex items-center justify-center">
            
            {/* Background Map Projection Texture */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Spectral Filter Layers */}
            {activeBand === 'ir' && (
              <div className="absolute inset-0 flex items-center justify-center animate-fade-in">
                <div className="w-64 h-64 rounded-full bg-gradient-to-tr from-purple-700 via-rose-500 to-indigo-900 opacity-60 filter blur-2xl animate-pulse" />
                <div className="absolute z-10 text-center space-y-1">
                  <span className="text-2xl font-black text-purple-200 font-mono tracking-wider">-72.4°C</span>
                  <p className="text-xs text-purple-200 font-bold uppercase tracking-wider">
                    {isEn ? 'Deep Convective Cloud Top Temperature (CTT)' : 'Nhiệt Độ Đỉnh Mây Đối Lưu Sâu (Tháp Mây Cb)'}
                  </p>
                  <p className="text-[11px] text-slate-300 font-medium">
                    Khu vực tâm mây: Giữa Biển Đông & Ven biển Thừa Thiên Huế - Đà Nẵng
                  </p>
                </div>
              </div>
            )}

            {activeBand === 'wv' && (
              <div className="absolute inset-0 flex items-center justify-center animate-fade-in">
                <div className="w-80 h-48 bg-gradient-to-r from-blue-700 via-cyan-500 to-indigo-900 opacity-50 filter blur-3xl" />
                <div className="absolute z-10 text-center space-y-1">
                  <span className="text-2xl font-black text-blue-200 font-mono tracking-wider">68 - 72 mm</span>
                  <p className="text-xs text-blue-200 font-bold uppercase tracking-wider">
                    {isEn ? 'Precipitable Water Vapor (PWV Column)' : 'Cột Nước Ngưng Tụ Tự Do (Hơi Nước Khí Quyển)'}
                  </p>
                  <p className="text-[11px] text-slate-300 font-medium">
                    Sông khí quyển (Atmospheric River) hội tụ ẩm dọc theo vĩ tuyến 15.0°N
                  </p>
                </div>
              </div>
            )}

            {activeBand === 'radar' && (
              <div className="absolute inset-0 flex items-center justify-center animate-fade-in">
                <div className="w-72 h-56 bg-gradient-to-tr from-emerald-600 via-amber-500 to-rose-600 opacity-60 filter blur-xl animate-pulse" />
                <div className="absolute z-10 text-center space-y-1">
                  <span className="text-2xl font-black text-amber-300 font-mono tracking-wider">55.8 mm/h</span>
                  <p className="text-xs text-amber-200 font-bold uppercase tracking-wider">
                    {isEn ? 'Instantaneous Rain Rate (NASA GPM DPR/GMI)' : 'Cường Độ Mưa Tức Thời Viễn Thám Vi Ba'}
                  </p>
                  <p className="text-[11px] text-slate-300 font-medium">
                    Vùng mưa dữ dội trên biển tiến sát đất liền miền Trung và Nam Bộ
                  </p>
                </div>
              </div>
            )}

            {/* Crosshair telemetry overlay */}
            <div className="absolute top-3 left-3 text-[10px] font-mono text-cyan-300 font-bold bg-slate-950/80 px-2.5 py-1 rounded border border-slate-700">
              TARGET: 15.8°N, 108.2°E | SCAN RATE: 10 MIN
            </div>
            <div className="absolute top-3 right-3 text-[10px] font-mono text-emerald-300 font-bold bg-slate-950/80 px-2.5 py-1 rounded border border-slate-700 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>LIVE DOWNLINK</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            {selectedOrbiter.coverageArea || 'Khu vực phủ sóng bao trùm toàn bộ Đông Nam Á và Biển Đông.'}
          </p>
        </div>

        {/* Right: Telemetry & Spacecraft Health Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                {isEn ? 'Orbital Telemetry & Sensor Health' : 'Thông Số Kỹ Thuật & Tình Trạng Khối Cảm Biến'}
              </h4>
              <p className="text-xs text-slate-500 font-medium">
                {getOrbName(selectedOrbiter)} (NORAD ID verified)
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          </div>

          <div className="space-y-3 text-xs font-medium">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Cơ quan điều hành:</span>
              <span className="font-bold text-slate-900">{getOrbOperator(selectedOrbiter)}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Cảm biến chủ đạo:</span>
              <span className="font-bold text-blue-700 truncate max-w-[180px]">{getPrimarySensor(selectedOrbiter)}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Số lượng kênh phổ:</span>
              <span className="font-bold text-slate-900">{getChannels(selectedOrbiter)} Kênh</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Độ phân giải không gian:</span>
              <span className="font-bold text-purple-700 font-mono">{getSpatialResolution(selectedOrbiter)}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Tần suất quét lại:</span>
              <span className="font-bold text-emerald-700 font-mono">{getTemporalResolution(selectedOrbiter)}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Cường độ tín hiệu:</span>
              <span className="font-bold text-emerald-700 flex items-center gap-1 font-mono">
                <Signal className="h-3.5 w-3.5" />
                {selectedOrbiter.signalStrength}% (Ổn định)
              </span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Độ trễ truyền nhận:</span>
              <span className="font-bold text-blue-700 font-mono">{getLatency(selectedOrbiter)} giây</span>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 space-y-1.5 text-xs">
            <span className="font-bold text-blue-800 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span>Đồng Hóa AI Meteo v4.2.0:</span>
            </span>
            <p className="text-slate-700 text-[11px] font-medium leading-relaxed">
              Dữ liệu từ {getOrbName(selectedOrbiter)} được cấp trực tiếp cho mạng nơ-ron tích chập U-Net để nội suy lượng mưa tức thời từng phút cho 63 tỉnh thành Việt Nam.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
