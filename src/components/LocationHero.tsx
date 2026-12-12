import React from 'react';
import { MapPin, CloudSun, Map, RadioTower } from 'lucide-react';
import type { Language } from '../types';
import type { Province34 } from '../data/provinces34';

type Tab = 'forecast' | 'map' | 'stations';

const provinceBackgrounds: Record<string, string> = {
  tuyenquang: 'tuyenquang', caobang: 'caobang', laichau: 'laichau', laocai: 'laocai',
  thainguyen: 'thainguyen', dienbien: 'dienbien', langson: 'langson', sonla: 'sonla',
  phutho: 'phutho', bacninh: 'bacninh', quangninh: 'quangninh', hanoi: 'hanoi',
  haiphong: 'haiphong', hungyen: 'hungyen', ninhbinh: 'ninhbinh', thanhhoa: 'thanhhoa',
  nghean: 'nghean', hatinh: 'hatinh', quangtri: 'quangtri', hue: 'hue', danang: 'danang',
  quangngai: 'quangngai', gialai: 'gialai', daklak: 'daklak', khanhhoa: 'khanhhoa',
  lamdong: 'lamdong', dongnai: 'dongnai', hochiminh: 'hochiminh', tayninh: 'tayninh',
  dongthap: 'dongthap', angiang: 'angiang', vinhlong: 'vinhlong', cantho: 'cantho', camau: 'camau'
};

const tabCopy: Record<Tab, { vi: string; en: string; subVi: string; subEn: string }> = {
  forecast: {
    vi: 'Thời tiết tham khảo & khám phá địa phương', en: 'Weather reference & local discovery',
    subVi: 'Thông tin thời tiết tham khảo theo địa danh bạn đang chọn', subEn: 'Reference weather insights for your selected destination'
  },
  map: {
    vi: 'Bản đồ thời tiết Việt Nam', en: 'Vietnam weather map',
    subVi: 'Theo dõi bản đồ, radar và diễn biến thời tiết khu vực', subEn: 'Explore maps, radar and regional weather conditions'
  },
  stations: {
    vi: 'Mạng lưới trạm quan trắc', en: 'Weather observation stations',
    subVi: 'Khám phá dữ liệu quan trắc theo khu vực', subEn: 'Explore observation data across the region'
  }
};

export const LocationHero: React.FC<{ province: Province34; activeTab: Tab; lang: Language }> = ({ province, activeTab, lang }) => {
  const imageName = provinceBackgrounds[province.id] || 'north-valley';
  const copy = tabCopy[activeTab];
  const isEn = lang === 'en';

  return (
    <section
      className="location-hero relative isolate flex min-h-[190px] items-end overflow-hidden rounded-3xl bg-slate-800 shadow-lg sm:min-h-[220px]"
      style={{ backgroundImage: `url('/location-backgrounds/provinces/${imageName}.webp')` }}
      aria-label={`${isEn ? 'Location background' : 'Hình nền địa danh'}: ${isEn ? province.nameEn : province.name}`}
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-slate-950/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/5" />
      <div className="relative z-10 max-w-3xl p-6 text-white sm:p-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
          {activeTab === 'forecast' ? <CloudSun size={14} /> : activeTab === 'map' ? <Map size={14} /> : <RadioTower size={14} />}
          GoodEather · {isEn ? 'Vietnam' : 'Việt Nam'}
        </div>
        <h1 className="text-2xl font-black tracking-tight drop-shadow-md sm:text-3xl">
          {isEn ? province.nameEn : province.name}
        </h1>
        <p className="mt-1 text-sm font-semibold text-white/95 sm:text-base">{isEn ? copy.en : copy.vi}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-white/80 sm:text-sm">
          <MapPin size={14} /> {isEn ? copy.subEn : copy.subVi}
        </p>
      </div>
      <div className="pointer-events-none absolute right-5 top-5 hidden rounded-2xl border border-white/20 bg-black/15 px-3 py-2 text-right text-[10px] font-semibold text-white/80 backdrop-blur-md sm:block">
        {isEn ? province.regionLabelEn : province.regionLabelVi}
      </div>
    </section>
  );
};
