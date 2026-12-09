/**
 * KULLANICI / YETKİ YÖNETİMİ (sadece admin) — Müşteriyi memur yapma veya yetkisini geri alma.
 */
import React, {useEffect, useState} from 'react';
import {Users, RefreshCw, Search, ShieldCheck} from 'lucide-react';
import {apiFetch} from '../services/auth';
interface Account {id:number; name:string; email:string; role:'admin'|'officer'|'customer'; created_at:string;}
export function UserManagementView() {
  const [users,setUsers]=useState<Account[]>([]);
  const [search,setSearch]=useState('');
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState<number|null>(null);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');
  const load=async()=>{
    setLoading(true);setError('');
    try {const response=await apiFetch('./api/users.php');const result=await response.json();if(!result.success)throw new Error(result.error);setUsers(result.data);}
    catch(e){setError(String(e));}finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);
  const change=async(user:Account)=>{
    setBusy(user.id);setError('');setMessage('');
    const role=user.role==='officer'?'customer':'officer';
    try {
      const response=await apiFetch('./api/users.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:user.id,role})});
      const result=await response.json();if(!result.success)throw new Error(result.error);
      setUsers(rows=>rows.map(row=>row.id===user.id?{...row,role}:row));
      setMessage(`${user.name}: ${role==='officer'?'memur yetkisi verildi':'memur yetkisi kaldırıldı'}.`);
    }catch(e){setError(String(e));}finally{setBusy(null);}
  };
  const labels={admin:'Admin',officer:'Memur',customer:'Müşteri'};
  const filtered=users.filter(u=>`${u.name} ${u.email}`.toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr')));
  return <section className="space-y-5">
    <div className="flex items-start justify-between gap-3"><div><h1 className="text-xl font-bold text-slate-900 flex gap-2 items-center"><Users size={24}/>Kullanıcı / Yetki Yönetimi</h1><p className="mt-2 text-sm text-slate-500">Kayıtlı müşterilere memur yetkisi verebilir veya bu yetkiyi kaldırabilirsiniz.</p></div><button onClick={load} disabled={loading||busy!==null} className="p-2 rounded-lg border bg-white" aria-label="Kullanıcıları yenile"><RefreshCw size={18}/></button></div>
    <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 text-sm text-teal-900 flex gap-3"><ShieldCheck className="shrink-0" size={20}/><p>Memurlar tüm analiz ve proforma taleplerini görebilir, onaylayabilir ve kategori/deney yönetimini kullanabilir. Kullanıcılara yetki verme hakkı yalnızca admindedir. Yeni kişiler önce Kayıt ol ekranından hesap açmalıdır.</p></div>
    <label className="flex items-center gap-2 bg-white border rounded-xl px-3 py-2"><Search size={18} className="text-slate-400"/><input aria-label="Kullanıcı ara" className="w-full outline-none text-sm py-1" placeholder="Ad soyad veya e-posta ile ara…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    <div className="bg-white border rounded-xl divide-y overflow-hidden">
      {loading?<p className="p-6 text-slate-500">Kullanıcılar yükleniyor…</p>:filtered.length===0?<p className="p-6 text-slate-500">Kullanıcı bulunamadı.</p>:filtered.map(user=><div key={user.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0"><p className="font-semibold text-slate-900 break-words">{user.name}</p><p className="text-sm text-slate-500 break-all">{user.email}</p></div>
        <div className="flex gap-3 items-center shrink-0"><span className={`text-xs font-semibold rounded-full px-3 py-1 ${user.role==='customer'?'bg-slate-100 text-slate-700':'bg-amber-100 text-amber-900'}`}>{labels[user.role]}</span>
          {user.role==='admin'?<span className="text-xs text-slate-400">Yönetici hesabı</span>:<button disabled={busy!==null||loading} onClick={()=>change(user)} aria-label={`${user.name}: ${user.role==='officer'?'Memur yetkisini kaldır':'Memur yetkisi ver'}`} className={`text-xs font-semibold px-3 py-2 rounded-lg disabled:opacity-50 ${user.role==='officer'?'bg-slate-100 text-slate-700 border':'bg-teal-700 text-white'}`}>{busy===user.id?'Kaydediliyor…':user.role==='officer'?'Yetkiyi kaldır':'Memur yap'}</button>}
        </div></div>)}
    </div>
  </section>;
}
