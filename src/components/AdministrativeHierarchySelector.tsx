import React, { useState } from 'react';
import { 
  MapPin, 
  Search, 
  Compass, 
  Mountain, 
  Check, 
  ChevronRight,
  Sparkles,
  Building2
} from 'lucide-react';
import { 
  VIETNAM_ADMINISTRATIVE_DATA, 
  ProvinceLocation, 
  District, 
  WardCommune, 
  searchVietnamLocations,
  FlatLocationResult
} from '../data/vietnamLocations';
import { Language } from '../types';

interface AdministrativeHierarchySelectorProps {
  selectedProvince: ProvinceLocation;
  selectedDistrict: District;
  selectedWard: WardCommune;
  onSelectHierarchy: (province: ProvinceLocation, district: District, ward: WardCommune) => void;
  lang?: Language;
}

export const AdministrativeHierarchySelector: React.FC<AdministrativeHierarchySelectorProps> = ({
  selectedProvince,
  selectedDistrict,
  selectedWard,
  onSelectHierarchy,
  lang = 'vi'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FlatLocationResult[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isEn = lang === 'en';

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 1) {
      setSearchResults(searchVietnamLocations(val));
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectSearchResult = (result: FlatLocationResult) => {
    const prov = VIETNAM_ADMINISTRATIVE_DATA.find((p) => p.id === result.provinceId);
    if (prov) {
      const dist = prov.districts.find((d) => d.id === result.districtId);
      if (dist) {
        const ward = dist.wards.find((w) => w.id === result.wardId);
        if (ward) {
          onSelectHierarchy(prov, dist, ward);
          setSearchQuery('');
          setSearchResults([]);
          setIsDropdownOpen(false);
        }
      }
    }
  };

  const handleProvinceChange = (provinceId: string) => {
    const prov = VIETNAM_ADMINISTRATIVE_DATA.find((p) => p.id === provinceId);
    if (prov) {
      const dist = prov.districts[0];
      const ward = dist.wards[0];
      onSelectHierarchy(prov, dist, ward);
    }
  };

  const handleDistrictChange = (districtId: string) => {
    const dist = selectedProvince.districts.find((d) => d.id === districtId);
    if (dist) {
      const ward = dist.wards[0];
      onSelectHierarchy(selectedProvince, dist, ward);
    }
  };

  const handleWardChange = (wardId: string) => {
    const ward = selectedDistrict.wards.find((w) => w.id === wardId);
    if (ward) {
      onSelectHierarchy(selectedProvince, selectedDistrict, ward);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-sm text-slate-900">
      
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 flex-wrap">
              <span>{isEn ? 'Vietnam Administrative Subdivision Locator' : 'Bộ Định Vị Hành Chính Chi Tiết Từng Phường Xã'}</span>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] text-blue-700 font-bold font-mono">
                {isEn ? '38+ Provinces & Merged Units' : '38+ Tỉnh Thành & Đơn Vị Sau Sáp Nhập'}
              </span>
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              {isEn 
                ? 'Select any Province (Sơn La, Lạng Sơn to Cà Mau & Islands), District, or Ward/Commune' 
                : 'Tra cứu khí tượng chi tiết từ Sơn La, Lạng Sơn đến Cà Mau và các đơn vị hành chính sau sáp nhập'}
            </p>
          </div>
        </div>

        {/* Search Box */}
        <div className="relative w-full md:w-80">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setIsDropdownOpen(true)}
              placeholder={isEn ? 'Search Son La, Lang Son, ward, commune...' : 'Tìm Sơn La, Lạng Sơn, Cà Mau, phường, xã...'}
              className="w-full rounded-xl bg-slate-50 border border-slate-300 pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          {/* Search dropdown results */}
          {searchQuery.trim().length > 1 && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 rounded-xl bg-white border border-slate-200 shadow-xl z-50 max-h-64 overflow-y-auto divide-y divide-slate-100">
              {searchResults.map((res) => (
                <button
                  key={`${res.provinceId}-${res.districtId}-${res.wardId}`}
                  onClick={() => handleSelectSearchResult(res)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 text-xs transition-colors flex items-start justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                      <MapPin className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
                      <span>{res.wardName}</span>
                      {res.isMergedUnit && (
                        <span className="bg-amber-100 text-amber-900 text-[10px] px-1.5 py-0.2 rounded font-bold border border-amber-200">
                          {isEn ? 'Post-merger' : 'Sau sáp nhập'}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5 font-medium">
                      {res.districtName}, {res.provinceName}
                    </p>
                  </div>
                  <span className="text-[10px] text-purple-700 font-mono font-bold flex-shrink-0 mt-1">
                    {res.elevationM}m
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3-Tier Cascading Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Tier 1: Province */}
        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            1. {isEn ? 'Province / Municipality' : 'Tỉnh / Thành Phố Trực Thuộc'}
          </label>
          <select
            value={selectedProvince.id}
            onChange={(e) => handleProvinceChange(e.target.value)}
            className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-semibold shadow-xs"
          >
            <optgroup label="Miền Bắc (Bắc Bộ)">
              {VIETNAM_ADMINISTRATIVE_DATA.filter((p) => p.region === 'north').map((p) => (
                <option key={p.id} value={p.id}>
                  {isEn ? p.nameEn : p.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Miền Trung (Trung Bộ)">
              {VIETNAM_ADMINISTRATIVE_DATA.filter((p) => p.region === 'central').map((p) => (
                <option key={p.id} value={p.id}>
                  {isEn ? p.nameEn : p.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Miền Nam (Nam Bộ)">
              {VIETNAM_ADMINISTRATIVE_DATA.filter((p) => p.region === 'south').map((p) => (
                <option key={p.id} value={p.id}>
                  {isEn ? p.nameEn : p.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Biển Đảo Chủ Quyền">
              {VIETNAM_ADMINISTRATIVE_DATA.filter((p) => p.region === 'islands').map((p) => (
                <option key={p.id} value={p.id}>
                  {isEn ? p.nameEn : p.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Tier 2: District */}
        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            2. {isEn ? 'District / County' : 'Quận / Huyện / Thị Xã'}
          </label>
          <select
            value={selectedDistrict.id}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-semibold shadow-xs"
          >
            {selectedProvince.districts.map((d) => (
              <option key={d.id} value={d.id}>
                {isEn ? d.nameEn : d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Tier 3: Ward / Commune */}
        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            3. {isEn ? 'Ward / Commune / Town' : 'Phường / Xã / Thị Trấn'}
          </label>
          <select
            value={selectedWard.id}
            onChange={(e) => handleWardChange(e.target.value)}
            className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-semibold shadow-xs"
          >
            {selectedDistrict.wards.map((w) => (
              <option key={w.id} value={w.id}>
                {isEn ? w.nameEn : w.name} ({w.elevationM}m)
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Breadcrumb & Selected Microclimate Summary Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs border-t border-slate-200">
        <div className="flex items-center gap-1.5 flex-wrap text-slate-700 font-medium">
          <span className="font-bold text-blue-700">
            {isEn ? selectedProvince.nameEn : selectedProvince.name}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-bold text-blue-700">
            {isEn ? selectedDistrict.nameEn : selectedDistrict.name}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-extrabold text-blue-900 bg-blue-100/70 px-2 py-0.5 rounded-md border border-blue-200">
            {isEn ? selectedWard.nameEn : selectedWard.name}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
          <span className="flex items-center gap-1">
            <Mountain className="h-3.5 w-3.5 text-purple-600" />
            <span>Cao độ: <strong className="text-slate-900 font-mono font-bold">{selectedWard.elevationM}m</strong></span>
          </span>
          <span>•</span>
          <span className="text-emerald-700 font-bold">
            {selectedWard.localMicroclimateNote || (isEn ? 'Optimal sensor resolution' : 'Trạm quan trắc chuẩn hóa')}
          </span>
        </div>
      </div>

      {/* Post-merger Administrative Note (Sau sáp nhập vừa xong 2024-2025) */}
      {(selectedProvince.isMergedOrUpgraded || selectedDistrict.isMergedUnit || selectedWard.isMergedUnit) && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs text-amber-950 flex items-start gap-2 shadow-xs">
          <Sparkles className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">
              {isEn ? 'Official Administrative Reorganization Status: ' : 'Đơn vị hành chính sau sáp nhập 2024-2025 theo Nghị quyết Quốc hội: '}
            </span>
            <span className="text-amber-900 font-medium">
              {selectedWard.mergedNote || selectedDistrict.mergedNote || selectedProvince.notes}
            </span>
          </div>
        </div>
      )}

    </div>
  );
};
