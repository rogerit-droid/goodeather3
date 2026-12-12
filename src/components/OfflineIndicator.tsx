import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, RefreshCw, HardDrive, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Language } from '../types';

interface OfflineIndicatorProps {
  isOfflineMode: boolean;
  lastSyncFormatted?: string | null;
  onRetrySync: () => void;
  lang?: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  isOfflineMode,
  lastSyncFormatted,
  onRetrySync,
  lang = 'vi'
}) => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      setTimeout(() => setJustReconnected(false), 5000);
      onRetrySync();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onRetrySync]);

  const isEn = lang === 'en';

  if (justReconnected) {
    return (
      <div className="fixed top-20 right-4 z-50 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-xs text-emerald-900 shadow-xl backdrop-blur-xs animate-fade-in">
        <Wifi className="h-4 w-4 text-emerald-600 animate-pulse" />
        <div>
          <p className="font-bold">
            {isEn ? 'Internet Reconnected' : 'Đã khôi phục kết nối mạng'}
          </p>
          <p className="text-[11px] text-emerald-700 font-medium">
            {isEn ? 'Syncing latest satellite & station feeds...' : 'Đang tự động cập nhật dữ liệu viễn thám mới nhất...'}
          </p>
        </div>
      </div>
    );
  }

  // Show if browser is offline OR if app is actively serving offline cached data
  if (!isOnline || isOfflineMode) {
    return (
      <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 flex items-center justify-between gap-3 rounded-2xl bg-white border border-amber-300 p-3 text-xs text-slate-900 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
            <WifiOff className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-amber-800">
                {isEn ? 'Offline Mode (Service Worker Active)' : 'Chế độ Ngoại tuyến (Service Worker)'}
              </span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium mt-0.5">
              {isEn
                ? `Viewing last cached forecast${lastSyncFormatted ? ` (${lastSyncFormatted})` : ''}`
                : `Đang xem dự báo đã lưu gần nhất${lastSyncFormatted ? ` (${lastSyncFormatted})` : ''}`}
            </p>
          </div>
        </div>

        <button
          onClick={onRetrySync}
          className="flex items-center gap-1 flex-shrink-0 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-800 transition-colors cursor-pointer shadow-2xs"
        >
          <RefreshCw className="h-3 w-3" />
          <span>{isEn ? 'Retry' : 'Thử lại'}</span>
        </button>
      </div>
    );
  }

  return null;
};
