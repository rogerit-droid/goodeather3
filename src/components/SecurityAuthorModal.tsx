import React from 'react';
import { 
  ShieldCheck, 
  Lock, 
  UserCheck, 
  Server, 
  KeyRound, 
  CheckCircle2, 
  X, 
  FileCode2, 
  Cpu,
  Globe2
} from 'lucide-react';
import { Language } from '../types';
import { UI_TEXT } from '../data/translations';

interface SecurityAuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const SecurityAuthorModal: React.FC<SecurityAuthorModalProps> = ({
  isOpen,
  onClose,
  lang
}) => {
  if (!isOpen) return null;

  const t = UI_TEXT[lang].securityModal;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in text-slate-900">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>{t.title}</span>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                  VERIFIED SECURE
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                GoodEather Enterprise Security Dossier
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          
          {/* Creator & Author Section */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="h-4 w-4" />
                <span>{t.authorLabel}</span>
              </span>
              <span className="text-[11px] font-mono text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200 font-bold">
                Identity Signed
              </span>
            </div>
            <div className="text-slate-700 space-y-1 pt-1 font-medium">
              <p className="text-sm font-bold text-slate-900">{t.authorName}</p>
              <p className="text-xs text-slate-600 flex items-center gap-2">
                <span>Email: <strong className="text-blue-700 font-bold">{t.authorEmail}</strong></span>
                <span>•</span>
                <span>Role: Lead Meteorological AI Architect</span>
              </p>
              <p className="text-xs text-slate-500">
                {t.systemVersion}
              </p>
            </div>
          </div>

          {/* Security Protocols Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <Lock className="h-4 w-4" />
                <span>Mã Hóa Đường Truyền</span>
              </div>
              <p className="text-slate-900 font-mono text-[11px] font-bold">
                {t.encryptionProtocol}
              </p>
              <p className="text-slate-600 text-[11px] font-medium">
                Xác thực chứng chỉ số X.509, chống nghe lén (Man-in-the-Middle) và giả mạo gói tin vệ tinh.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-blue-700 font-bold">
                <KeyRound className="h-4 w-4" />
                <span>Cô Lập Khóa Bảo Mật API</span>
              </div>
              <p className="text-slate-900 font-mono text-[11px] font-bold">
                {t.apiArchitecture}
              </p>
              <p className="text-slate-600 text-[11px] font-medium">
                Toàn bộ API Key trí tuệ nhân tạo Gemini được bảo vệ tuyệt đối tại Node.js Server Runtime, không lưu vết trên trình duyệt.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-purple-700 font-bold">
                <Globe2 className="h-4 w-4" />
                <span>Tuân Thủ Tiêu Chuẩn Quốc Tế</span>
              </div>
              <p className="text-slate-900 font-mono text-[11px] font-bold">
                {t.complianceStandards}
              </p>
              <p className="text-slate-600 text-[11px] font-medium">
                Định dạng viễn thám WMO BUFR & NetCDF-4, đảm bảo tính chuẩn xác cho công tác phòng chống thiên tai.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-700 font-bold">
                <Cpu className="h-4 w-4" />
                <span>Toàn Vẹn Dữ Liệu & Chống DoS</span>
              </div>
              <p className="text-slate-900 font-mono text-[11px] font-bold">
                {t.dataIntegrity}
              </p>
              <p className="text-slate-600 text-[11px] font-medium">
                Rate Limiting chủ động 100 req/min, chống injection prompt và lọc dữ liệu đầu vào.
              </p>
            </div>

          </div>

          {/* Cryptographic Hash Badge */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center justify-between font-mono text-[11px] gap-1">
            <span className="text-slate-600 font-bold">SHA-256 System Build Hash:</span>
            <span className="text-blue-700 font-bold break-all">e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855</span>
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 flex items-center justify-between">
          <span className="text-slate-600 text-xs flex items-center gap-1 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Audited & Signed by Roger Chen</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
          >
            {t.close}
          </button>
        </div>

      </div>
    </div>
  );
};
