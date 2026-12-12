import React, { useState } from 'react';
import { Download, Smartphone, X, CheckCircle2, Apple } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';

interface PWAInstallButtonProps {
  lang?: Language;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang = 'vi' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const isEn = lang === 'en';

  // If already running as installed PWA, do not show button
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    return (
      <button
        id="pwa-install-btn"
        onClick={install}
        title={isEn ? 'Install GoodEather App on your device' : 'Cài đặt GoodEather lên thiết bị (PWA)'}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors shadow-2xs cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 text-blue-600 animate-bounce" />
        <span className="hidden sm:inline">{isEn ? 'Install App' : 'Cài Đặt App'}</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          id="pwa-ios-install-btn"
          onClick={() => setShowIOSGuide(true)}
          title={isEn ? 'Install on iPhone / iPad' : 'Cài đặt GoodEather trên iPhone/iPad'}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
        >
          <Apple className="h-3.5 w-3.5 text-slate-800" />
          <span className="hidden sm:inline">{isEn ? 'Install iOS' : 'Cài App iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl text-slate-900 animate-fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    {isEn ? 'Install on iPhone / iPad' : 'Cài Đặt Trên iPhone & iPad'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs text-slate-600 font-medium">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
                    1
                  </span>
                  <p>
                    {isEn 
                      ? 'Tap the Share button in Safari toolbar (the square with arrow).' 
                      : 'Nhấn vào nút Chia sẻ (Share) trên thanh công cụ Safari (biểu tượng hình vuông có mũi tên lên).'}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
                    2
                  </span>
                  <p>
                    {isEn 
                      ? 'Scroll down and tap "Add to Home Screen".' 
                      : 'Cuộn xuống và chọn "Thêm vào Màn hình chính" (Add to Home Screen).'}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
                    3
                  </span>
                  <p>
                    {isEn 
                      ? 'Enjoy full offline weather forecasts anytime directly from your home screen!' 
                      : 'Mở ứng dụng GoodEather trực tiếp từ màn hình chính và tra cứu thời tiết kể cả khi không có mạng!'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 text-xs transition-colors cursor-pointer shadow-xs"
              >
                {isEn ? 'Got it' : 'Đã hiểu'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
