import React from 'react';
import { 
  Clock, 
  Sun, 
  Moon, 
  CloudRain, 
  Wind, 
  Droplets, 
  ShieldAlert,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { StationForecast, Language } from '../types';

interface HourlyForecastSliderProps {
  station: StationForecast;
  selectedHour: number;
  onSelectHour: (hour: number) => void;
  lang?: Language;
}

export const HourlyForecastSlider: React.FC<HourlyForecastSliderProps> = ({
  station,
  selectedHour,
  onSelectHour,
  lang = 'vi'
}) => {
  const isEn = lang === 'en';

  // Generate 24 hours diurnal cycle based on station tempMin, tempMax, and rain pattern
  const hoursData = Array.from({ length: 24 }, (_, h) => {
    // Diurnal temperature curve (min at 5am, max at 2pm)
    const sinFactor = Math.sin(((h - 5) / 18) * Math.PI);
    const tempRange = station.tempMax - station.tempMin;
    const temp = Math.round(station.tempMin + Math.max(0, sinFactor) * tempRange);

    // Diurnal rain likelihood (tropical afternoon convection peaks between 14h - 18h)
    let rainProb = 15;
    if (h >= 13 && h <= 18) {
      rainProb = Math.min(95, Math.round(station.rainMm24h > 50 ? 85 : 55));
    } else if (h >= 19 && h <= 23) {
      rainProb = Math.min(80, Math.round(station.rainMm24h > 80 ? 70 : 35));
    } else if (h >= 0 && h <= 6) {
      rainProb = 20;
    }

    // Diurnal UV index (0 during night, peak around noon)
    let uv = 0;
    if (h >= 6 && h <= 17) {
      const uvSin = Math.sin(((h - 6) / 11) * Math.PI);
      uv = Math.round(uvSin * (station.tempMax > 33 ? 10 : 7) * 10) / 10;
    }

    // Humidity peaks in early morning and drops in afternoon
    const humidity = Math.round(92 - Math.max(0, sinFactor) * 22);

    return {
      hour: h,
      hourFormatted: `${h.toString().padStart(2, '0')}:00`,
      temp,
      rainProb,
      uv,
      humidity,
      windSpeed: Math.round(station.windSpeedKmh * (0.8 + Math.random() * 0.4))
    };
  });

  const currentHourData = hoursData[selectedHour] || hoursData[14];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-sm text-slate-900">
      
      {/* Header with currently active hour metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-950 flex items-center gap-2">
              <span>{isEn ? '24-Hour Diurnal Forecast Timeline' : 'Diễn Biến Khí Tượng Chi Tiết 24 Giờ Trong Ngày'}</span>
              <span className="text-xs font-mono font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {currentHourData.hourFormatted}
              </span>
            </h4>
            <p className="text-[11px] text-slate-600 font-medium">
              {isEn 
                ? 'Slide or tap any hour to view atmospheric temperature, precipitation probability, and UV' 
                : 'Kéo thanh trượt hoặc chạm vào từng mốc giờ để xem nhiệt độ, khả năng mưa và độ ẩm'}
            </p>
          </div>
        </div>

        {/* Selected hour instant badge metrics */}
        <div className="flex items-center gap-3 text-xs flex-wrap font-medium">
          <span className="rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-200 text-slate-800">
            Nhiệt độ: <strong className="text-blue-700 font-mono font-bold">{currentHourData.temp}°C</strong>
          </span>
          <span className="rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-200 text-slate-800">
            Khả năng mưa: <strong className="text-purple-700 font-mono font-bold">{currentHourData.rainProb}%</strong>
          </span>
          <span className="rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-200 text-slate-800">
            Chỉ số UV: <strong className="text-amber-700 font-mono font-bold">{currentHourData.uv}</strong>
          </span>
        </div>
      </div>

      {/* Interactive 24-Hour Scrubber Carousel */}
      <div className="relative">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-slate-300">
          {hoursData.map((item) => {
            const isSelected = item.hour === selectedHour;
            const isDay = item.hour >= 6 && item.hour <= 18;

            return (
              <button
                key={item.hour}
                onClick={() => onSelectHour(item.hour)}
                className={`flex-shrink-0 w-16 p-2 rounded-xl text-center border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500 shadow-sm'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <p className="text-[10px] font-mono text-slate-600 font-semibold">{item.hourFormatted}</p>
                
                <div className="my-1.5 flex justify-center">
                  {isDay ? (
                    <Sun className={`h-4 w-4 ${isSelected ? 'text-amber-500 animate-spin-slow' : 'text-amber-500'}`} />
                  ) : (
                    <Moon className={`h-4 w-4 ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`} />
                  )}
                </div>

                <p className={`text-xs font-bold font-mono ${isSelected ? 'text-blue-700' : 'text-slate-900'}`}>
                  {item.temp}°
                </p>

                <div className="mt-1 flex items-center justify-center gap-0.5 text-[9px] text-purple-700 font-mono font-bold">
                  <Droplets className="h-2.5 w-2.5" />
                  <span>{item.rainProb}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Range Slider for quick desktop scrubber */}
      <div className="flex items-center gap-3 pt-1">
        <span className="text-[10px] text-slate-500 font-mono font-semibold">00:00</span>
        <input
          type="range"
          min="0"
          max="23"
          value={selectedHour}
          onChange={(e) => onSelectHour(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
        />
        <span className="text-[10px] text-slate-500 font-mono font-semibold">23:00</span>
      </div>

    </div>
  );
};
