import React, { useState } from 'react';
import { X, Mail, LockKeyhole, Loader2, ShieldCheck, UserRound } from 'lucide-react';
import { Language } from '../types';
import { loginWithEmail, registerWithEmail, requestPasswordReset, refreshCurrentUser, googleAppSignIn, resendVerificationEmail, recordActivity } from '../lib/firebaseAuth';

interface Props { isOpen: boolean; onClose: () => void; lang: Language; onAuthenticated?: () => void; }
export const AuthModal: React.FC<Props> = ({ isOpen, onClose, lang, onAuthenticated }) => {
  const [mode, setMode] = useState<'login'|'register'|'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const en = lang === 'en';
  if (!isOpen) return null;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'register') {
        await registerWithEmail(email, password);
        await recordActivity('register');
        setMessage(en ? 'Account created. Check your inbox to verify your email.' : 'Đã tạo tài khoản. Hãy kiểm tra email để xác minh tài khoản.');
      } else if (mode === 'reset') {
        await requestPasswordReset(email);
        setMessage(en ? 'If the email is registered, a reset link has been sent.' : 'Nếu email đã đăng ký, liên kết đặt lại mật khẩu sẽ được gửi tới hộp thư.');
      } else {
        await loginWithEmail(email, password);
        const user = await refreshCurrentUser();
        await recordActivity('login');
        if (user && !user.emailVerified) { setNeedsVerification(true); setMessage(en ? 'Please verify your email before continuing.' : 'Vui lòng xác minh email trước khi tiếp tục.'); return; }
        onAuthenticated?.(); onClose();
      }
    } catch (err: any) {
      const code = String(err?.code || '');
      const vi: Record<string,string> = {
        'auth/email-already-in-use':'Email này đã được đăng ký.',
        'auth/invalid-email':'Địa chỉ email không hợp lệ.',
        'auth/weak-password':'Mật khẩu cần tối thiểu 6 ký tự.',
        'auth/invalid-credential':'Email hoặc mật khẩu không chính xác.',
        'auth/too-many-requests':'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau.'
      };
      setError(en ? (err?.message || 'Authentication failed.') : (vi[code] || err?.message || 'Không thể xác thực lúc này.'));
    } finally { setBusy(false); }
  };
  const signInGoogle = async () => { setBusy(true); setError(''); try { await googleAppSignIn(); await recordActivity('login', { provider: 'google' }); onAuthenticated?.(); onClose(); } catch (err: any) { setError(err?.message || 'Google sign-in failed.'); } finally { setBusy(false); } };
  const resend = async () => { setBusy(true); try { await resendVerificationEmail(); setMessage(en ? 'Verification email sent again.' : 'Đã gửi lại email xác minh.'); } catch (err: any) { setError(err?.message || 'Không gửi được email.'); } finally { setBusy(false); } };
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title">
    <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
      <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X size={20}/></button>
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><ShieldCheck size={25}/></div>
      <h2 id="auth-title" className="text-2xl font-black text-slate-900">{mode==='register'?(en?'Create account':'Tạo tài khoản'):mode==='reset'?(en?'Reset password':'Đặt lại mật khẩu'):(en?'Sign in to GoodEather':'Đăng nhập GoodEather')}</h2>
      <p className="mt-1 text-sm text-slate-500">{en?'One account for your GoodEather experience.':'Một tài khoản dùng cho các tiện ích GoodEather.'}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold text-slate-700">Email
          <span className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3"><Mail size={17} className="text-slate-400"/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full py-3 outline-none" placeholder="you@example.com"/></span>
        </label>
        {mode !== 'reset' && <label className="block text-sm font-semibold text-slate-700">{en?'Password':'Mật khẩu'}
          <span className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3"><LockKeyhole size={17} className="text-slate-400"/><input required minLength={6} type="password" autoComplete={mode==='register'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="w-full py-3 outline-none" placeholder="••••••••"/></span>
        </label>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-60">{busy?<Loader2 className="animate-spin" size={18}/>:<UserRound size={18}/>} {mode==='register'?(en?'Create account':'Đăng ký'):mode==='reset'?(en?'Send reset link':'Gửi liên kết đặt lại'):(en?'Sign in':'Đăng nhập')}</button>
      </form>
      {needsVerification && <button disabled={busy} onClick={resend} className="mt-3 w-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800">{en?'Resend verification email':'Gửi lại email xác minh'}</button>}
      {mode === 'login' && <button type="button" disabled={busy} onClick={signInGoogle} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"><span className="font-black text-blue-600">G</span>{en?'Continue with Google':'Tiếp tục với Google'}</button>}
      <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm font-semibold text-blue-700">
        {mode!=='login' && <button onClick={()=>{setMode('login');setMessage('');setError('')}}>{en?'Sign in':'Đăng nhập'}</button>}
        {mode!=='register' && <button onClick={()=>{setMode('register');setMessage('');setError('')}}>{en?'Create account':'Tạo tài khoản'}</button>}
        {mode!=='reset' && <button onClick={()=>{setMode('reset');setMessage('');setError('')}}>{en?'Forgot password?':'Quên mật khẩu?'}</button>}
      </div>
      <p className="mt-5 text-center text-xs text-slate-400">{en?'Email verification is sent after registration.':'Sau khi đăng ký, hệ thống sẽ gửi email xác minh.'}</p>
    </div>
  </div>;
};
