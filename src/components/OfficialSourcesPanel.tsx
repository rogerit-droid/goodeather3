import React from 'react';
import { ExternalLink, ShieldAlert, Radio, Waves, Wind } from 'lucide-react';
import { Province34 } from '../data/provinces34';
import { Language } from '../types';

interface OfficialSourcesPanelProps {
  province: Province34;
  lang: Language;
}

interface OfficialLink {
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  href: string;
  icon: React.ReactNode;
  accent: string;
}

/**
 * Outbound-link directory only.
 *
 * This panel deliberately does NOT fetch, scrape, embed or re-display any
 * official warning status. It links to third-party weather maps and the
 * model data source used by the app.
 */
export const OfficialSourcesPanel: React.FC<OfficialSourcesPanelProps> = ({ province, lang }) => {
  const isEn = lang === 'en';

  const links: OfficialLink[] = [
    {
      titleVi: 'Windy — Bản đồ thời tiết trực quan',
      titleEn: 'Windy — Visual weather map',
      descVi: 'Xem dự báo thời tiết trực quan theo vị trí trên Windy. Đây là công cụ của bên thứ ba; GoodEather không nhúng, sao chép hay phát lại dữ liệu Windy.',
      descEn: 'View a visual weather forecast for this location on Windy. This is a third-party tool; GoodEather does not embed, copy or re-publish Windy data.',
      href: `https://www.windy.com/?${province.lat.toFixed(2)},${province.lng.toFixed(2)},6`,
      icon: <Wind className="h-5 w-5" />,
      accent: 'border-blue-200 bg-blue-50 text-blue-800'
    },
    {
      titleVi: 'Open-Meteo — Dữ liệu mô hình ECMWF/GFS/CAMS',
      titleEn: 'Open-Meteo — ECMWF/GFS/CAMS model data',
      descVi: 'Nguồn dữ liệu mô hình tham khảo mà GoodEather đang sử dụng, kèm ghi nguồn theo điều khoản của Open-Meteo.',
      descEn: 'The model data source used by GoodEather, attributed under the Open-Meteo terms.',
      href: 'https://open-meteo.com/',
      icon: <Waves className="h-5 w-5" />,
      accent: 'border-cyan-200 bg-cyan-50 text-cyan-800'
    },
    {
      titleVi: 'GDACS — Theo dõi thiên tai toàn cầu (UN/EC)',
      titleEn: 'GDACS — Global disaster monitoring (UN/EC)',
      descVi: 'Thông tin tham khảo về xoáy thuận nhiệt đới và thiên tai quy mô lớn trên phạm vi toàn cầu. Không phải dự báo hay cảnh báo chính thức của cơ quan khí tượng Việt Nam.',
      descEn: 'Reference information on tropical cyclones and large-scale hazards worldwide. Not an official forecast or warning from any Vietnamese meteorological agency.',
      href: 'https://www.gdacs.org/',
      icon: <Radio className="h-5 w-5" />,
      accent: 'border-orange-200 bg-orange-50 text-orange-800'
    }
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4" id="reference-links">
      <div className="flex flex-col gap-2 border-b border-slate-100 pb-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-950">
          <ShieldAlert className="h-5 w-5 text-amber-600" />
          {isEn ? 'Weather reference links' : 'Liên kết tra cứu thời tiết'}
        </h3>
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
          {isEn
            ? 'GoodEather is a lookup and link directory. It does not issue forecasts or disaster warnings. Values shown are model references, not official forecasts from any meteorological agency. For a visual forecast, open Windy; for official information, follow the competent authorities.'
            : 'GoodEather là công cụ tra cứu và tổng hợp liên kết, không phát hành dự báo hay cảnh báo thiên tai. Số liệu hiển thị là thông tin tham khảo từ mô hình, không phải dự báo chính thức của cơ quan khí tượng. Để xem dự báo trực quan, hãy mở Windy; thông tin chính thức theo cơ quan có thẩm quyền.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex h-full flex-col gap-2 rounded-xl border p-4 transition-colors hover:brightness-[0.98] ${link.accent}`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/80 shadow-xs">
                {link.icon}
              </span>
              <ExternalLink className="h-4 w-4 shrink-0 opacity-70 group-hover:opacity-100" />
            </div>
            <p className="text-sm font-bold leading-snug">{isEn ? link.titleEn : link.titleVi}</p>
            <p className="text-xs leading-relaxed opacity-90">{isEn ? link.descEn : link.descVi}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-bold underline underline-offset-2">
              {isEn ? 'Open reference page' : 'Mở trang tham khảo'}
            </span>
          </a>
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-500">
        {isEn
          ? 'Links open in a new tab. GoodEather does not control the content, availability or licensing of third-party sites.'
          : 'Liên kết mở trong tab mới. GoodEather không kiểm soát nội dung, tính sẵn sàng hay giấy phép của các trang bên thứ ba.'}
      </p>
    </section>
  );
};
