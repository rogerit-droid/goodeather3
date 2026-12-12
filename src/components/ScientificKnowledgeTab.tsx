import React, { useState } from 'react';
import { 
  BookOpen, 
  ExternalLink, 
  GraduationCap, 
  Orbit, 
  Cpu, 
  Award, 
  FileText, 
  CheckCircle2, 
  Filter,
  Sparkles
} from 'lucide-react';
import { ScientificCitation, Language } from '../types';
import { SCIENTIFIC_CITATIONS } from '../data/scientificKnowledge';

interface ScientificKnowledgeTabProps {
  lang: Language;
}

export const ScientificKnowledgeTab: React.FC<ScientificKnowledgeTabProps> = ({ lang }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCitation, setSelectedCitation] = useState<ScientificCitation>(SCIENTIFIC_CITATIONS[0]);

  const categories = [
    { id: 'all', labelVi: 'Tất Cả Tài Liệu', labelEn: 'All Documents' },
    { id: 'cyclone_physics', labelVi: 'Vật Lý Xoáy Thuận & Bão', labelEn: 'Cyclone Physics' },
    { id: 'ensemble', labelVi: 'Dự Báo Tổ Hợp (Ensemble)', labelEn: 'Ensemble Forecasting' },
    { id: 'ai_deep_learning', labelVi: 'Trí Tuệ Nhân Tạo & Học Sâu', labelEn: 'AI Deep Learning' },
    { id: 'satellite_remote_sensing', labelVi: 'Viễn Thám Vệ Tinh', labelEn: 'Satellite Remote Sensing' },
    { id: 'teleconnections', labelVi: 'Hoàn Lưu Khí Hậu Việt Nam', labelEn: 'Vietnam Teleconnections' }
  ];

  const filtered = selectedCategory === 'all' 
    ? SCIENTIFIC_CITATIONS 
    : SCIENTIFIC_CITATIONS.filter(c => c.category === selectedCategory);

  return (
    <div className="space-y-6 animate-fade-in text-slate-900">
      
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-sm">
        <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider">
          <GraduationCap className="h-4 w-4" />
          <span>{lang === 'vi' ? 'CƠ SỞ KHOA HỌC & CÁC CÔNG TRÌNH NGHIÊN CỨU HÀNG ĐẦU THẾ GIỚI' : 'SCIENTIFIC FOUNDATIONS & PEER-REVIEWED RESEARCH CITATIONS'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
          {lang === 'vi' 
            ? 'Tham Khảo Các Nhà Khoa Học, Cơ Quan Khí Tượng & Hệ Thống Vệ Tinh Toàn Cầu' 
            : 'Reference to Global Scientists, Meteorological Institutes & Space Satellite Systems'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-4xl">
          {lang === 'vi'
            ? 'Hệ thống AI Meteo Vietnam được xây dựng trên nền tảng các công trình nghiên cứu nhiệt động học bão, dự báo tổ hợp xác suất, mô hình học sâu khí quyển và dữ liệu viễn thám đa quang phổ từ các cơ quan đầu ngành: ECMWF, NOAA, JMA, NASA, CMA và Viện IMHEN Việt Nam.'
            : 'The AI Meteo Vietnam framework is grounded in thermodynamic tropical cyclone physics, stochastic ensemble prediction, deep learning atmospheric networks, and multi-spectral satellite remote sensing from ECMWF, NOAA, JMA, NASA, CMA, and IMHEN Vietnam.'}
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border ${
              selectedCategory === cat.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            {lang === 'vi' ? cat.labelVi : cat.labelEn}
          </button>
        ))}
      </div>

      {/* Grid: Citations List & Selected Dossier Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Citations Card List */}
        <div className="lg:col-span-6 space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedCitation(item)}
              className={`cursor-pointer rounded-xl p-4 border transition-all ${
                selectedCitation.id === item.id
                  ? 'border-blue-600 bg-blue-50/60 shadow-sm ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                    {item.year} • {item.category.toUpperCase().replace(/_/g, ' ')}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-700 font-medium">
                    {item.authors}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {item.institution}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: In-depth Research Abstract & Implementation Context */}
        <div className="lg:col-span-6">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
            
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-700 font-bold">
                SCIENTIFIC RESEARCH DOSSIER
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                {selectedCitation.title}
              </h3>
              <p className="text-xs text-slate-700 font-medium mt-1">
                <strong className="text-slate-900">{lang === 'vi' ? 'Tác giả:' : 'Authors:'}</strong> {selectedCitation.authors}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                <strong className="text-slate-700">{lang === 'vi' ? 'Cơ quan nghiên cứu:' : 'Institution:'}</strong> {selectedCitation.institution} ({selectedCitation.year})
              </p>
            </div>

            {/* Scientific Abstract */}
            <div className="space-y-2 text-xs">
              <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                {lang === 'vi' ? 'Tóm Tắt Khoa Học & Ý Nghĩa Ứng Dụng:' : 'Scientific Abstract & Applied Value:'}
              </h5>
              <p className="text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-medium">
                {lang === 'vi' ? selectedCitation.abstractVi : selectedCitation.abstractEn}
              </p>
            </div>

            {/* Application into AI Meteo Vietnam */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-blue-800">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>{lang === 'vi' ? 'Tích hợp vào Hệ thống AI Meteo Vietnam:' : 'Integrated into AI Meteo Engine:'}</span>
              </div>
              <p className="text-slate-700 leading-relaxed text-[11px] font-medium">
                {lang === 'vi' 
                  ? 'Thuật toán dự báo của hệ thống sử dụng trực tiếp các phương trình vật lý nhiệt động học và trường khí hậu từ nghiên cứu này để hiệu chỉnh độ lệch dự báo mưa 24h và ước tính sức gió giật cho 63 tỉnh thành Việt Nam.'
                  : 'The operational physics engine directly ingests thermodynamic equations and climate fields from this research to bias-correct 24h precipitation and wind gust estimates across Vietnam.'}
              </p>
            </div>

            {/* Reference link */}
            <div className="pt-2 flex items-center justify-between text-xs text-slate-600 font-medium">
              <span>Định danh / Nguồn:</span>
              <a
                href={selectedCitation.doiOrUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-blue-700 hover:text-blue-800 underline font-mono text-[11px] font-bold"
              >
                <span>{selectedCitation.doiOrUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
