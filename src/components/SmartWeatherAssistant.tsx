import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  ExternalLink,
  MapPin,
  Globe
} from 'lucide-react';
import { Province34 } from '../data/provinces34';
import { HourlyDetailedWeather } from '../data/localUtilitiesData';
import { Language } from '../types';

interface SmartWeatherAssistantProps {
  province: Province34;
  dateStr: string;
  hour: number;
  weather: HourlyDetailedWeather;
  lang: Language;
}

interface QaSource {
  type: 'web' | 'maps';
  title: string;
  uri: string;
  snippet?: string;
}

interface QaMessage {
  id: string;
  question: string;
  answer: string;
  sources: QaSource[];
  usedTool: 'googleSearch' | 'googleMaps';
  model?: string;
}

export const SmartWeatherAssistant: React.FC<SmartWeatherAssistantProps> = ({
  province,
  dateStr,
  hour,
  weather,
  lang
}) => {
  const isEn = lang === 'en';
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<QaMessage[]>([]);

  const suggestions = isEn
    ? [
        `Predict future Air Quality (AQI) in ${province.shortName} next month and winter inversion risk`,
        `Estimate future road traffic density in ${province.shortName} at 17:30 on rainy weekdays`,
        `Are there any typhoons, tropical depressions, or cold surges approaching Vietnam?`,
        `Suggest top local restaurants and hotels near central ${province.shortName}`
      ]
    : [
        `Dự báo chất lượng không khí (AQI) của ${province.shortName} vào tháng sau hoặc mùa đông tới như thế nào?`,
        `Ước tính mật độ giao thông tương lai ở ${province.shortName} vào khung giờ tan tầm 17:30 nếu trời mưa lớn?`,
        `Hiện tại hoặc sắp tới có cơn bão, áp thấp nhiệt đới hay đợt không khí lạnh nào hướng về Việt Nam không?`,
        `Gợi ý các quán ăn ngon, khách sạn thuận tiện gần trung tâm ${province.shortName} trên bản đồ?`
      ];

  const handleAsk = async (queryText?: string) => {
    const q = (queryText ?? input).trim();
    if (!q || isLoading) return;

    setIsLoading(true);
    setErrorMsg(null);
    if (!queryText) setInput('');

    try {
      const res = await fetch('/api/weather/smart-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          provinceName: province.name,
          provinceNameEn: province.nameEn,
          lat: province.lat,
          lng: province.lng,
          dateStr,
          hour,
          currentMetrics: {
            tempC: weather.tempC,
            windSpeedKmh: weather.windSpeedKmh,
            windDirection: weather.windDirection,
            beaufortLevel: weather.beaufortLevel,
            rainMm: weather.rainMm,
            aqi: weather.aqi,
            pm25: weather.pm25,
            waveLevel: weather.waveLevel
          },
          lang
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Smart Q&A request failed');
      }

      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          question: q,
          answer: data.answer || '',
          sources: Array.isArray(data.sources) ? data.sources : [],
          usedTool: data.usedTool === 'googleMaps' ? 'googleMaps' : 'googleSearch',
          model: data.model || undefined
        },
        ...prev
      ]);
    } catch (err: any) {
      setErrorMsg(err?.message || (isEn ? 'Failed to get AI response.' : 'Không thể xử lý câu hỏi lúc này.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <span>
              {isEn
                ? 'GoodEather Smart Q&A — Future Projections & Real-Time Grounding'
                : 'Hỏi Đáp Thông Minh GoodEather — Thời Gian Thực & Dự Phóng Tương Lai'}
            </span>
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {isEn
              ? 'Ask about real-time conditions or future data not yet published (future AQI, future traffic density, upcoming storms) via Google Search & Maps.'
              : 'Hỏi đáp mọi thông tin hiện tại hoặc dữ liệu tương lai chưa công bố (AQI tương lai, mật độ giao thông tương lai, bão/không khí lạnh, địa điểm) qua Google Search & Google Maps.'}
          </p>
        </div>
        <span className="text-[11px] font-mono text-slate-500 shrink-0">
          {province.shortName} · {dateStr} {weather.hourLabel}
        </span>
      </div>

      {/* Prompt Suggestions */}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isLoading}
            onClick={() => handleAsk(s)}
            className="text-left rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-blue-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isEn
              ? `Ask about ${province.shortName} future AQI, traffic density, storms, or places...`
              : `Nhập câu hỏi về ${province.shortName} (vd: AQI tháng tới, mật độ giao thông đường X lúc 18h, bão sắp tới...)`
          }
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white font-medium"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          <span>{isEn ? 'Ask AI' : 'Hỏi Đáp'}</span>
        </button>
      </form>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 font-medium">
          {errorMsg}
        </div>
      )}

      {/* Q&A Results History */}
      {history.length > 0 && (
        <div className="space-y-4 pt-2">
          {history.map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
                <p className="text-xs font-bold text-slate-950">{item.question}</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 shrink-0">
                  {item.usedTool === 'googleMaps' ? <MapPin className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                  <span>
                    {item.model
                      ? item.model
                      : item.usedTool === 'googleMaps'
                      ? 'Google Maps'
                      : 'Google Search'}
                  </span>
                </span>
              </div>

              <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {item.answer}
              </div>

              {item.sources.length > 0 && (
                <div className="border-t border-slate-200 pt-2.5 space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500">
                    {isEn ? 'Sources & Map Links:' : 'Nguồn tham chiếu & Liên kết Bản đồ:'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.sources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 hover:underline"
                      >
                        {src.type === 'maps' ? <MapPin className="h-3 w-3 text-rose-600 shrink-0" /> : null}
                        <span className="truncate max-w-[240px]">{src.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
