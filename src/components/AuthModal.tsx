/**
 * GİRİŞ / KAYIT EKRANI — Kullanıcı e-posta ve şifreyle giriş yapar ya da müşteri hesabı oluşturur.
 * Şifre en az 8 karakter olmalı; kayıtta şifre tekrarı kontrol edilir.
 */
import React, { useState } from 'react';
import { FlaskConical, ArrowRight, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { sessionRequest, SessionUser } from '../services/auth';
interface AuthModalProps { isOpen: boolean; allowClose?: boolean; onLogin: (user: SessionUser) => void; onClose: () => void; }
export const AuthModal: React.FC<AuthModalProps> = ({isOpen,onLogin,onClose,allowClose}) => {
  const [tab,setTab] = useState<'login'|'register'>('login');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [confirm,setConfirm] = useState('');
  const [name,setName] = useState('');
  const [phone,setPhone] = useState('');
  const [institution,setInstitution] = useState('');
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [visible,setVisible] = useState(false);
  if (!isOpen) return null;
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (busy) return; setError('');
    if (tab === 'register' && password !== confirm) {setError('Şifreler eşleşmiyor.'); return;}
    setBusy(true);
    try {
      await sessionRequest();
      const user = await sessionRequest({action:tab,email,password,name,phone,institution});
      if (user) { setPassword(''); setConfirm(''); onLogin(user); }
    } catch(e) { setError(e instanceof Error ? e.message : 'Bağlantı kurulamadı.'); }
    finally {setBusy(false);}
  };
  const input = 'w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white';
  return <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-100 flex items-start sm:items-center justify-center p-4 py-8">
    <section className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden" aria-label="Hesabınıza giriş">
      <header className="bg-[#005a60] px-7 py-7 text-white">
        <div className="flex items-center gap-3"><FlaskConical className="w-9 h-9 text-cyan-200"/><div><h1 className="text-2xl font-bold tracking-tight">UBATAM</h1><p className="text-xs text-teal-100">Uşak Üniversitesi · Analiz Portalı</p></div></div>
        {allowClose && <button type="button" onClick={onClose} className="float-right text-sm underline">Hesabıma dön</button>}
        <h2 className="mt-6 text-xl font-semibold">{tab === 'login' ? 'Tekrar hoş geldiniz' : 'Hesabınızı oluşturun'}</h2>
        <p className="mt-2 text-sm text-teal-100">{tab === 'login' ? 'Başvurularınızı ve analizlerinizi hesabınızdan takip edin.' : 'Analiz başvurularınız için bir müşteri hesabı açın.'}</p>
      </header>
      <div className="p-6 sm:p-7">
        <div className="flex rounded-xl bg-slate-100 p-1 mb-6" role="tablist">
          {(['login','register'] as const).map(t=><button key={t} type="button" role="tab" aria-selected={tab===t} disabled={busy} onClick={()=>{setTab(t);setError('');setPassword('');setConfirm('');}} className={`flex-1 py-2 rounded-lg text-sm font-semibold ${tab===t?'bg-white text-teal-800 shadow-sm':'text-slate-500'}`}>{t==='login'?'Giriş yap':'Kayıt ol'}</button>)}
        </div>
        <form onSubmit={submit} className="space-y-4">
          {tab==='register' && <label className="block text-sm font-medium text-slate-700">Ad soyad<input className={`${input} mt-1.5`} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" required minLength={2} maxLength={120}/></label>}
          <label className="block text-sm font-medium text-slate-700">{tab==='login'?'E-posta veya kullanıcı adı':'E-posta adresi'}<input className={`${input} mt-1.5`} type={tab==='login'?'text':'email'} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder={tab==='login'?'E-posta / kullanıcı adı':'ornek@eposta.com'} required maxLength={254}/></label>
          {tab==='register' && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><label className="text-sm font-medium text-slate-700">Telefon<input className={`${input} mt-1.5`} type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} maxLength={40}/></label><label className="text-sm font-medium text-slate-700">Kurum (isteğe bağlı)<input className={`${input} mt-1.5`} autoComplete="organization" value={institution} onChange={e=>setInstitution(e.target.value)} maxLength={200}/></label></div>}
          <label className="block text-sm font-medium text-slate-700">Şifre<div className="relative mt-1.5"><input className={`${input} pr-12`} type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={tab==='login'?'current-password':'new-password'} required minLength={tab==='register'?8:1} maxLength={72}/><button type="button" aria-label={visible?'Şifreyi gizle':'Şifreyi göster'} onClick={()=>setVisible(!visible)} className="absolute right-3 top-3 text-slate-500">{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button></div>{tab==='register'&&<span className="text-xs text-slate-500 font-normal">En az 8 karakter kullanın.</span>}</label>
          {tab==='register'&&<label className="block text-sm font-medium text-slate-700">Şifre tekrar<input className={`${input} mt-1.5`} type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required/></label>}
          {error&&<div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-50 text-red-800 text-sm border border-red-200"><AlertCircle size={18} className="shrink-0"/>{error}</div>}
          <button disabled={busy} className="w-full flex justify-center items-center gap-2 py-3 rounded-xl bg-[#00828a] hover:bg-[#006e75] text-white text-sm font-semibold disabled:opacity-60">{busy?<Loader2 className="animate-spin" size={18}/>:<ArrowRight size={18}/>} {busy?'Lütfen bekleyin…':tab==='login'?'Giriş yap':'Hesap oluştur'}</button>
        </form>
        <p className="mt-5 text-xs text-slate-500 text-center">Hesabınıza telefonunuzdan veya bilgisayarınızdan giriş yapabilirsiniz.</p>
      </div>
    </section>
  </div>;
};
