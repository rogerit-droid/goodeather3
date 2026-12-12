import React from 'react';
import { GlobalModelComparison, SatelliteDataPoint, Language } from '../types';
import { 
  Cpu, 
  Satellite, 
  Layers, 
  Globe2, 
  Compass, 
  Activity, 
  CheckCircle2, 
  Sparkles,
  ThermometerSnowflake,
  Waves
} from 'lucide-react';
import { UI_TEXT } from '../data/translations';

interface ScientificModelsTabProps {
  models: GlobalModelComparison[];
  satellites: SatelliteDataPoint[];
  lang?: Language;
}

export const ScientificModelsTab: React.FC<ScientificModelsTabProps> = ({
  models,
  satellites,
  lang = 'vi'
}) => {
  const isEn = lang === 'en';

  return (
    <div className="space-y-6 animate-fade-in text-slate-900">
      
      {/* Intro Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider mb-1">
          <Globe2 className="h-4 w-4" />
          <span>{isEn ? 'SCIENTIFIC FOUNDATIONS & GLOBAL NUMERICAL WEATHER PREDICTION (NWP)' : 'CƠ SỞ DỮ LIỆU KHOA HỌC & HỆ THỐNG MÔ PHỎNG KHÍ TƯỢNG TOÀN CẦU'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
          {isEn ? 'Global NWP Models Comparison (ECMWF, GFS, JMA & AI Ensemble)' : 'Đối Chiếu Các Mô Hình Dự Báo Hạn Mở Rộng (S2S) & Dữ Liệu Viễn Thám Vệ Tinh'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-4xl font-medium">
          {isEn 
            ? 'Reference model values for Northern, Central, and Southern Vietnam are drawn from multi-model data assimilation by international meteorological centers (ECMWF IFS/AIFS, NOAA GFS, JMA GSM) and Open-Meteo. These are model references only, not official forecasts or warnings; open Windy for a visual weather map.'
            : 'Số liệu tham khảo cho 3 miền Bắc - Trung - Nam và Biển Đông được lấy từ dữ liệu đồng hóa của các trung tâm khí tượng quốc tế (ECMWF, NOAA/NCEP, JMA) và Open-Meteo. Đây chỉ là số liệu mô hình tham khảo, không phải dự báo hay cảnh báo chính thức; mở Windy để xem bản đồ thời tiết trực quan.'}
        </p>
      </div>

      {/* Climate Teleconnections Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1 font-semibold">
            <span className="text-slate-800">{isEn ? 'ENSO Index (Pacific)' : 'Chỉ Số ENSO (Châu Đại Dương)'}</span>
            <ThermometerSnowflake className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-lg font-bold text-blue-800">{isEn ? 'Weak La Niña / Cold Neutral' : 'La Niña Yếu / Trung Tính Lạnh'}</p>
          <p className="text-[11px] text-slate-600 mt-1 font-medium">
            {isEn ? 'ONI index around -0.5°C; increases autumn rainfall by 25-40% across Vietnam coastal basins.' : 'Chỉ số ONI xấp xỉ -0.5°C; hình thái này làm gia tăng lượng mưa 25-40% so với trung bình nhiều năm tại Trung Bộ vào tháng 10.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1 font-semibold">
            <span className="text-slate-800">{isEn ? 'Madden-Julian Oscillation' : 'Dao Động MJO (Madden-Julian)'}</span>
            <Activity className="h-4 w-4 text-purple-600" />
          </div>
          <p className="text-lg font-bold text-purple-800">Phase 4 - 5 (Maritime Continent)</p>
          <p className="text-[11px] text-slate-600 mt-1 font-medium">
            {isEn ? 'Convective center positioned over East Sea, triggering tropical vorticity and intense thunderstorm clusters.' : 'Tâm đối lưu di chuyển vào khu vực Biển Đông và Đông Dương, tạo điều kiện kích hoạt xoáy thuận và mưa rào dữ dội.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1 font-semibold">
            <span className="text-slate-800">{isEn ? 'Sea Surface Temp (SST)' : 'Nhiệt Độ Mặt Nước Biển (SST)'}</span>
            <Waves className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-lg font-bold text-amber-800">29.6°C - 29.8°C</p>
          <p className="text-[11px] text-slate-600 mt-1 font-medium">
            {isEn ? 'East Sea thermal heat potential provides abundant latent moisture energy for extreme convective precipitation.' : 'Biển Đông duy trì nền nhiệt độ nước biển rất cao, nguồn cung cấp ẩm và động năng dồi dào cho các đợt mưa lũ cực đoan.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1 font-semibold">
            <span className="text-slate-800">{isEn ? 'ITCZ Monsoon Trough' : 'Dải Hội Tụ Nhiệt Đới (ITCZ)'}</span>
            <Compass className="h-4 w-4 text-rose-600" />
          </div>
          <p className="text-lg font-bold text-rose-700">Trục 14.5° - 16.0°N</p>
          <p className="text-[11px] text-slate-600 mt-1 font-medium">
            {isEn ? 'Oscillates across Central Vietnam, interacting with continental northeast surges to generate orographic lift.' : 'Vắt ngang qua Trung Trung Bộ, kết hợp với gió mùa Đông Bắc nén rãnh gây mưa địa hình cực lớn tại sườn Đông Trường Sơn.'}
          </p>
        </div>

      </div>

      {/* Global Models Comparison Grid */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Cpu className="h-4 w-4 text-blue-600" />
          <span>{isEn ? 'Global NWP Models Comparison Matrix' : 'Bảng Đối Chiếu Các Mô Hình Khí Tượng Toàn Cầu'}</span>
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {models.map((m, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between space-y-3 shadow-xs">
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{m.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">{m.organization}</p>
                  </div>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 border border-blue-200">
                    {isEn ? 'Resolution:' : 'Độ phân giải:'} {m.resolution}
                  </span>
                </div>

                <div className="space-y-2 mt-3 text-xs font-medium">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <span className="text-slate-600">{isEn ? 'Central Vietnam Bias:' : 'Xu thế mưa Miền Trung:'}</span>
                    <span className="font-bold text-purple-700">{m.centralRainBias}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <span className="text-slate-600">{isEn ? 'Southern Vietnam Bias:' : 'Xu thế mưa Miền Nam:'}</span>
                    <span className="font-bold text-blue-700">{m.southernRainBias}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <span className="text-slate-600">{isEn ? 'Typhoon Sensitivity:' : 'Nhạy cảm Bão / ATNĐ:'}</span>
                    <span className="font-bold text-amber-700">{m.typhoonSensitivity}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">{isEn ? 'S2S Confidence:' : 'Độ tin cậy S2S:'} <strong className="text-emerald-700 font-bold">{m.leadTimeConfidence}</strong></span>
                <span className="text-[11px] text-slate-500 font-mono font-medium line-clamp-1 max-w-[200px]">{m.coreTech}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Satellite Telemetry Section */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Satellite className="h-4 w-4 text-purple-600" />
          <span>{isEn ? 'Geostationary & Polar Satellites Observing Vietnam & East Sea' : 'Dữ Liệu Viễn Thám & Vệ Tinh Địa Tĩnh Quan Trắc Biển Đông'}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {satellites.map((sat, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs">
              <div className="border-b border-slate-100 pb-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm">{sat.satelliteName}</h4>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <p className="text-[11px] text-slate-500 font-medium">{sat.operator} • {sat.orbitType}</p>
              </div>

              <div className="space-y-1.5 text-xs font-medium">
                <p className="text-slate-700">
                  <span className="text-slate-500 font-semibold">{isEn ? 'Sensor Bands:' : 'Kênh cảm biến:'}</span> {sat.bandInfo}
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isEn ? 'Cloud Cover:' : 'Độ che phủ mây:'}</span>
                  <span className="font-bold text-slate-900">{sat.cloudCoverPercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isEn ? 'Cloud Top Temp (CTT):' : 'Nhiệt độ đỉnh mây (CTT):'}</span>
                  <span className="font-bold text-purple-700">{sat.convectiveCloudTopTempC}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isEn ? 'Sea Surface Temp:' : 'SST mặt biển:'}</span>
                  <span className="font-bold text-amber-700">{sat.seaSurfaceTempC}°C</span>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-700 border border-slate-200">
                <p className="font-bold text-blue-700 mb-0.5">{isEn ? 'Remote Sensing Assessment:' : 'Nhận định viễn thám:'}</p>
                <p className="font-medium">{sat.statusNotes}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
