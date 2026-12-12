import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Users, X, RefreshCw, ShieldCheck, Loader2, LogOut } from 'lucide-react';
import { Language } from '../types';
import { auth } from '../lib/firebaseAuth';

type Tab = 'overview' | 'users' | 'activity';
interface Props { isOpen: boolean; onClose: () => void; lang: Language; onLogin: () => void; onLogout: () => void | Promise<void>; }

export const AdminDashboard: React.FC<Props> = ({ isOpen, onClose, lang, onLogin, onLogout }) => {
  const en = lang === 'en';
  const [tab, setTab] = useState<Tab>('overview');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [me, setMe] = useState<any>(null);
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  const request = useCallback(async (url: string, init: RequestInit = {}) => {
    const user = auth.currentUser;
    if (!user) throw new Error(en ? 'Please sign in first.' : 'Vui lòng đăng nhập trước.');
    const token = await user.getIdToken();
    const response = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
  }, [en]);

  const load = useCallback(async () => {
    setBusy(true); setError('');
    try {
      const profile = await request('/api/me'); setMe(profile);
      if (profile.role !== 'admin') { setError(en ? 'Your account does not have administrator permissions.' : 'Tài khoản hiện tại chưa được cấp quyền quản trị.'); setBusy(false); return; }
      if (tab === 'overview') { setOverview(await request('/api/admin/overview')); }
      if (tab === 'users') { setUsers((await request('/api/admin/users')).users || []); }
      if (tab === 'activity') { setLogs((await request('/api/admin/activity?limit=100')).logs || []); }
    } catch (e: any) { setError(e.message || 'Request failed.'); }
    finally { setBusy(false); }
  }, [request, tab, en]);

  useEffect(() => { if (isOpen) void load(); }, [isOpen, load]);
  if (!isOpen) return null;
  const changeRole = async (uid: string, role: 'admin' | 'user') => { try { await request(`/api/admin/users/${uid}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }); await load(); } catch (e: any) { setError(e.message); } };

  return <div className="fixed inset-0 z-[130] overflow-y-auto bg-slate-950/70 p-2 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="admin-title">
    <section className="mx-auto min-h-[85vh] max-w-6xl overflow-hidden rounded-3xl bg-slate-50 shadow-2xl">
      <header className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white sm:px-7"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500"><ShieldCheck/></span><div><h2 id="admin-title" className="text-lg font-black">GoodEather Admin</h2><p className="text-xs text-slate-300">{en ? 'Administration & audit console' : 'Trung tâm quản trị và kiểm soát hoạt động'}</p></div></div><div className="flex items-center gap-2">{auth.currentUser && <button onClick={() => void onLogout()} className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-bold text-white hover:bg-white/10"><LogOut size={15}/>{en ? 'Sign out' : 'Đăng xuất'}</button>}<button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-white/10"><X/></button></div></header>
      {!auth.currentUser ? <div className="p-10 text-center"><ShieldCheck className="mx-auto mb-3 text-slate-400" size={40}/><p className="font-bold">{en ? 'Sign in to continue' : 'Vui lòng đăng nhập để tiếp tục'}</p><button onClick={onLogin} className="mt-4 rounded-xl bg-blue-700 px-5 py-2.5 font-bold text-white">{en ? 'Sign in' : 'Đăng nhập'}</button></div> : <div className="grid min-h-[70vh] md:grid-cols-[220px_1fr]">
        <aside className="border-b border-slate-200 bg-white p-3 md:border-b-0 md:border-r"><div className="mb-3 rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{en ? 'Signed in as' : 'Đang đăng nhập'}</p><p className="break-all text-sm font-bold text-slate-800">{me?.email || auth.currentUser.email}</p><p className="mt-1 text-[11px] font-bold uppercase text-blue-700">{me?.role || '…'}</p></div><nav className="grid grid-cols-2 gap-1 md:grid-cols-1">{([['overview',en?'Overview':'Tổng quan',Activity],['users',en?'Users':'Người dùng',Users],['activity',en?'Activity logs':'Nhật ký hoạt động',Activity]] as const).map(([key,label,Icon])=><button key={key} onClick={()=>setTab(key)} className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${tab===key?'bg-blue-50 text-blue-800':'text-slate-600 hover:bg-slate-50'}`}><Icon size={17}/>{label}</button>)}</nav><button onClick={load} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600"><RefreshCw size={14}/>{en?'Refresh':'Làm mới'}</button></aside>
        <main className="min-w-0 p-4 sm:p-6">{error&&<div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{error}{error.includes('đăng nhập')||error.includes('sign in')?<button onClick={onLogin} className="ml-2 underline">{en?'Sign in':'Đăng nhập'}</button>:null}</div>}{busy&&<div className="flex items-center gap-2 py-4 text-sm text-slate-500"><Loader2 className="animate-spin" size={17}/>{en?'Loading…':'Đang tải dữ liệu…'}</div>}
          {tab==='overview'&&<><h3 className="mb-4 text-xl font-black text-slate-900">{en?'System overview':'Tổng quan hệ thống'}</h3><div className="grid gap-3 sm:grid-cols-3"><Metric label={en?'Users':'Người dùng'} value={overview?.users ?? '—'} icon={<Users/>}/></div><h4 className="mb-2 mt-7 font-bold">{en?'Recent activity':'Hoạt động gần đây'}</h4><LogList logs={overview?.recentActivity || []} en={en}/></>}
          {tab==='users'&&<><h3 className="mb-4 text-xl font-black">{en?'User management':'Quản lý người dùng'}</h3><div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-100 text-xs uppercase text-slate-500"><tr><th className="p-3">Email</th><th className="p-3">{en?'Status':'Trạng thái'}</th><th className="p-3">Role</th><th className="p-3">{en?'Action':'Thao tác'}</th></tr></thead><tbody>{users.map(u=><tr key={u.uid} className="border-t border-slate-100"><td className="p-3"><div className="font-semibold">{u.email||u.displayName||u.uid}</div><div className="text-[10px] text-slate-400">{u.uid}</div></td><td className="p-3">{u.disabled?'Disabled':u.emailVerified?'Verified':'Unverified'}</td><td className="p-3">{u.role}</td><td className="p-3"><button onClick={()=>changeRole(u.uid,u.role==='admin'?'user':'admin')} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold">{u.role==='admin'?(en?'Remove admin':'Gỡ admin'):(en?'Make admin':'Cấp admin')}</button></td></tr>)}</tbody></table></div></>}
          {tab==='activity'&&<><h3 className="mb-4 text-xl font-black">{en?'Activity logs':'Nhật ký hoạt động'}</h3><LogList logs={logs} en={en}/></>}
        </main>
      </div>}
    </section>
  </div>;
};

const Metric = ({label,value,icon}:{label:string;value:any;icon:React.ReactNode}) => <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="mb-3 flex items-center justify-between text-slate-400">{icon}<span className="text-xs font-semibold">{label}</span></div><p className="text-2xl font-black text-slate-900">{value}</p></div>;
const LogList = ({logs,en}:{logs:any[];en:boolean}) => <div className="space-y-2">{logs.map(log=><div key={log.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"><div className="min-w-0"><p className="break-all text-sm font-bold text-slate-800">{log.action}</p><p className="break-all text-xs text-slate-500">{log.email||log.uid||'system'}</p></div><time className="shrink-0 text-[11px] text-slate-400">{log.createdAt?new Date(log.createdAt).toLocaleString(en?'en-US':'vi-VN'):'—'}</time></div>)}{!logs.length&&<p className="rounded-xl bg-white p-5 text-sm text-slate-500">{en?'No activity recorded yet.':'Chưa có nhật ký hoạt động.'}</p>}</div>;
