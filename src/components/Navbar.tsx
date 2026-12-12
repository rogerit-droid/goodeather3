import React from 'react';
import { CloudSun, Languages, Clock, UserRound, BookOpen, ShieldCheck, LogOut } from 'lucide-react';
import { Language } from '../types';

interface NavbarProps {
  activeTab: 'forecast' | 'map' | 'stations';
  setActiveTab: (tab: 'forecast' | 'map' | 'stations') => void;
  lang: Language;
  onToggleLang: () => void;
  onResetToNow: () => void;
  onOpenAuth?: () => void;
  onOpenReader?: () => void;
  onOpenAdmin?: () => void;
  currentUserEmail?: string | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  lang,
  onToggleLang,
  onResetToNow,
  onOpenAuth,
  onOpenReader,
  onOpenAdmin,
  currentUserEmail,
  onLogout
}) => {
  const isEn = lang === 'en';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md text-slate-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setActiveTab('forecast')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <CloudSun className="h-5 w-5" />
            </span>
            <span className="font-extrabold text-slate-950 tracking-tight text-lg font-display whitespace-nowrap shrink-0">
              GoodEather
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            <button
              type="button"
              id="nav-tab-forecast"
              onClick={() => setActiveTab('forecast')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'forecast'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300'
              }`}
            >
              {isEn ? 'Weather & Local Guide' : 'Dự Báo & Tiện Ích'}
            </button>

            <button
              type="button"
              id="nav-tab-map"
              onClick={() => setActiveTab('map')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'map'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300'
              }`}
            >
              {isEn ? '34-Province Map' : 'Bản Đồ 34 Tỉnh'}
            </button>

            <button
              type="button"
              id="nav-tab-stations"
              onClick={() => setActiveTab('stations')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'stations'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300'
              }`}
            >
              {isEn ? 'All Stations' : 'Danh Sách Trạm'}
            </button>
          </nav>

          {/* Zone 3: Account, time and language */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button type="button" onClick={onOpenReader} className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-800 hover:bg-violet-100"><BookOpen className="h-3.5 w-3.5"/><span>{isEn ? 'AI Reader' : 'AI Reader'}</span></button>
            <button type="button" onClick={onOpenAdmin} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"><ShieldCheck className="h-3.5 w-3.5"/><span>{isEn ? 'Admin' : 'Quản trị'}</span></button>
            {currentUserEmail ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-1.5">
                <span className="hidden xl:block max-w-36 truncate text-[11px] font-semibold text-emerald-900" title={currentUserEmail}>{currentUserEmail}</span>
                <button type="button" onClick={onLogout} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-rose-700 shadow-sm ring-1 ring-rose-100 hover:bg-rose-50" title={isEn ? 'Sign out' : 'Đăng xuất'}><LogOut className="h-3.5 w-3.5"/><span>{isEn ? 'Sign out' : 'Đăng xuất'}</span></button>
              </div>
            ) : (
              <button type="button" onClick={onOpenAuth} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-100"><UserRound className="h-3.5 w-3.5"/><span>{isEn ? 'Account' : 'Tài khoản'}</span></button>
            )}
            <button
              type="button"
              id="reset-now-btn"
              onClick={onResetToNow}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={isEn ? 'Jump to current date and hour' : 'Chuyển về ngày giờ hiện tại'}
            >
              <Clock className="h-3.5 w-3.5 text-blue-600" />
              <span>{isEn ? 'Now' : 'Hiện tại'}</span>
            </button>

            <button
              type="button"
              id="lang-toggle-btn"
              onClick={onToggleLang}
              title={isEn ? 'Chuyển sang Tiếng Việt' : 'Switch to English'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 text-blue-600" />
              <span>{lang.toUpperCase()}</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="flex md:hidden items-center gap-4 border-t border-slate-100 py-1.5 overflow-x-auto scrollbar-none text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('forecast')}
            className={`py-1.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'forecast' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600'
            }`}
          >
            {isEn ? 'Weather & Local Guide' : 'Dự Báo & Tiện Ích'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`py-1.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'map' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600'
            }`}
          >
            {isEn ? '34-Province Map' : 'Bản Đồ 34 Tỉnh'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stations')}
            className={`py-1.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'stations' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600'
            }`}
          >
            {isEn ? 'All Stations' : 'Danh Sách Trạm'}
          </button>
          {currentUserEmail ? (
            <button type="button" onClick={onLogout} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700">
              <LogOut size={13}/>{isEn ? 'Sign out' : 'Đăng xuất'}
            </button>
          ) : (
            <button type="button" onClick={onOpenAuth} className="whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-bold text-blue-700">{isEn ? 'Account' : 'Tài khoản'}</button>
          )}
          <button type="button" onClick={onOpenAdmin} className="whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-700">{isEn ? 'Admin' : 'Quản trị'}</button>
        </div>
      </div>
    </header>
  );
};
