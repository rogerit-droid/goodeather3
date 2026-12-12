import React, { useState } from 'react';
import { Loader2, Route, ExternalLink, MapPin } from 'lucide-react';

type RouteResult = { distanceKm: number; durationMinutes: number; originLabel: string; destinationLabel: string; destinationLat: number; destinationLng: number; mapsUrl: string; source: string };

export const RouteDistance: React.FC<{
  originLat: number; originLng: number; originLabel: string;
  destination: string; area?: string; lang?: 'vi' | 'en'; compact?: boolean;
}> = ({ originLat, originLng, originLabel, destination, area = '', lang = 'vi', compact = false }) => {
  const [result, setResult] = useState<RouteResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const en = lang === 'en';
  const calculate = async () => {
    setBusy(true); setError('');
    try {
      const params = new URLSearchParams({ originLat: String(originLat), originLng: String(originLng), originLabel, destination, area });
      const response = await fetch(`/api/geo/route?${params.toString()}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || (en ? 'Could not verify this place on the map.' : 'Chưa xác minh được địa điểm trên bản đồ.'));
      setResult(data as RouteResult);
    } catch (e: any) { setError(e?.message || (en ? 'Route lookup failed.' : 'Không tra cứu được tuyến đường.')); }
    finally { setBusy(false); }
  };
  return <div className={compact ? 'mt-1 text-[11px]' : 'mt-2 text-xs'}>
    {!result ? <button type="button" onClick={calculate} disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-60">
      {busy ? <Loader2 size={13} className="animate-spin"/> : <Route size={13}/>} {busy ? (en ? 'Checking route…' : 'Đang đo tuyến…') : (en ? 'Calculate actual road distance' : 'Đo quãng đường thực tế')}
    </button> : <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-900">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold"><Route size={13}/> {result.distanceKm.toFixed(1)} km · ~{Math.max(1, Math.round(result.durationMinutes))} phút</div>
      <div className="mt-1 text-[10px] leading-relaxed text-emerald-800">{en ? 'From' : 'Từ'}: {result.originLabel}<br/>{en ? 'To' : 'Đến'}: {result.destinationLabel}</div>
      <a href={result.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 font-bold text-blue-800 hover:underline"><MapPin size={12}/>{en ? 'Open exact route in Google Maps' : 'Mở đúng tuyến trên Google Maps'} <ExternalLink size={11}/></a>
      <div className="mt-1 text-[9px] text-emerald-700">{en ? 'OpenStreetMap / OSRM road route; duration is baseline and excludes live traffic. Verify the destination pin.' : 'Tuyến đường bộ OpenStreetMap / OSRM; thời gian là ước tính nền, không tính ùn tắc trực tiếp. Vui lòng kiểm tra ghim đích.'}</div>
    </div>}
    {error && <p role="status" className="mt-1 max-w-sm text-[10px] text-rose-700">{error}</p>}
  </div>;
};
