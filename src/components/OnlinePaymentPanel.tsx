/**
 * İYZİCO ONLINE ÖDEME PANELİ — Ödenecek kalem seçilir, İyzico'nun güvenli ödeme sayfasına yönlendirilir.
 * Kart bilgisi bu sitede hiç alınmaz. Ödeme geçmişi veritabanından (portal_payments) okunur.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { CreditCard, Lock, CheckCircle2, AlertCircle, Loader2, Receipt, ShieldCheck, ExternalLink, Clock } from 'lucide-react';
import { AnalysisApplication, Payment, ProformaRequest } from '../types';
import { fetchPayments, startIyzicoPayment } from '../services/api';

interface OnlinePaymentPanelProps {
  proformas: ProformaRequest[];
  applications: AnalysisApplication[];
  isOfficer: boolean;
}

interface PayTarget {
  key: string;
  kind: 'PROFORMA' | 'ANALIZ';
  id: string;
  no: string;
  label: string;
  amount: number;
  blocked?: string;
}

const fmt = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * İyzico Ortak Ödeme Sayfası (Checkout Form) ile online ödeme.
 * Kart bilgileri bu sitede alınmaz; müşteri İyzico'nun güvenli sayfasına yönlendirilir.
 */
export const OnlinePaymentPanel: React.FC<OnlinePaymentPanelProps> = ({ proformas, applications, isOfficer }) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [targetKey, setTargetKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPayments().then(res => {
      if (res.success) { setPayments(res.data); setConfigured(res.configured); }
      else setConfigured(false);
    });
  }, []);

  const isPaid = (kind: string, id: string) => payments.some(p => p.targetType === kind && p.targetId === id && p.status === 'ODENDI');

  // Ödenebilir kalemler: onaylı proformalar (sözleşme kabulü şart) ve numunesi kabul edilmiş analizler
  const targets: PayTarget[] = useMemo(() => {
    const list: PayTarget[] = [];
    proformas
      .filter(p => p.status === 'ONAYLANDI' && !isPaid('PROFORMA', p.id))
      .forEach(p => list.push({
        key: 'PRF:' + p.id, kind: 'PROFORMA', id: p.id, no: p.proformaNo,
        label: `Proforma ${p.proformaNo} (${p.items.length} kalem)`, amount: p.grandTotal,
        blocked: p.sozlesmeKabul ? undefined : 'Önce Onaylanmış Proformalar → Teklif-Sözleşme formunu kabul ediniz.'
      }));
    applications
      // Numunesi reddedilen analizler ödenmez, listede gösterilmez
      .filter(a => !a.proformaId && a.totalPrice > 0 && a.numuneKabul?.durum !== 'RED' && !isPaid('ANALIZ', a.id))
      .forEach(a => list.push({
        key: 'ANL:' + a.id, kind: 'ANALIZ', id: a.id, no: a.applicationNo,
        label: `Analiz ${a.applicationNo} - ${a.testName}`, amount: a.totalPrice,
        blocked: a.numuneKabul?.durum === 'KABUL' ? undefined : 'Numune kabul edildikten sonra ödenebilir.'
      }));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proformas, applications, payments]);

  const selected = targets.find(t => t.key === targetKey);

  // Sunucu İyzico ödeme sayfasını başlatır; tarayıcı o sayfaya yönlendirilir. Dönüşte ?odeme=basarili gelir.
  const pay = async () => {
    if (!selected) { setError('Lütfen ödeme yapılacak proforma veya analizi seçiniz.'); return; }
    if (selected.blocked) { setError(selected.blocked); return; }
    setBusy(true); setError('');
    const res = await startIyzicoPayment(selected.kind, selected.id);
    if (!res.success || !res.paymentPageUrl) { setBusy(false); setError(res.error || 'Ödeme başlatılamadı.'); return; }
    window.location.href = res.paymentPageUrl; // İyzico güvenli ödeme sayfası
  };

  const statusBadge = (p: Payment) =>
    p.status === 'ODENDI' ? <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">Ödendi</span>
      : p.status === 'HATA' ? <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold" title={p.errorMessage || ''}>Başarısız</span>
        : <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">Yarıda kaldı</span>;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-[#005a60] to-[#00828a] text-white flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-cyan-200" />
          <div>
            <h2 className="font-bold text-sm">Online Ödeme (Kredi / Banka Kartı)</h2>
            <p className="text-[11px] text-teal-100">Ödemeler İyzico güvenli ödeme altyapısı ile alınır · 3D Secure · Taksit seçenekleri</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] bg-white/10 px-2 py-1 rounded"><Lock className="w-3.5 h-3.5" />iyzico ile Öde</div>
      </div>

      <div className="p-5 space-y-4 text-xs">
        {configured === false && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Online ödeme henüz yapılandırılmadı. Yönetici, İyzico API anahtarlarını <code>api/iyzico_config.php</code> dosyasına girmelidir. Bu sırada IBAN ile havale/EFT yapabilirsiniz.</span>
          </div>
        )}

        {!isOfficer && (
          <>
            <label className="block">
              <span className="font-semibold text-slate-700">Ödenecek kalem</span>
              <select value={targetKey} onChange={(e) => { setTargetKey(e.target.value); setError(''); }} className="mt-1 w-full p-2 bg-slate-50 border border-slate-300 rounded-lg">
                <option value="">— Seçiniz —</option>
                {targets.map(t => <option key={t.key} value={t.key}>{t.label} — {fmt(t.amount)} TL{t.blocked ? ' (bekliyor)' : ''}</option>)}
              </select>
            </label>
            {targets.length === 0 && <p className="text-slate-500">Ödenmeyi bekleyen onaylı proforma veya analiz bulunmuyor.</p>}
            {selected && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span>{selected.label}</span>
                <span className="text-base font-bold font-mono text-[#006e75]">{fmt(selected.amount)} TL</span>
              </div>
            )}
            {selected?.blocked && <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex gap-1"><Clock className="w-4 h-4 shrink-0" />{selected.blocked}</div>}
            {error && <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-800 flex gap-1"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
            <button disabled={busy || !configured} onClick={pay} className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#1e64ff] hover:bg-[#1752d6] text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
              iyzico ile Güvenli Öde
            </button>
            <p className="text-[11px] text-slate-500 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" />Kart bilgileriniz UBATAM sunucularına gelmez; doğrudan İyzico'nun güvenli sayfasına girilir.</p>
          </>
        )}

        <div className="pt-3 border-t border-slate-200">
          <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-1"><Receipt className="w-4 h-4 text-[#00828a]" />{isOfficer ? 'Tüm Online Ödemeler' : 'Ödeme Geçmişim'}</h3>
          {payments.length === 0 ? <p className="text-slate-500">Henüz online ödeme yok.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 text-slate-600 text-left">
                  <tr><th className="p-2">Ref</th><th className="p-2">Kalem</th>{isOfficer && <th className="p-2">Ödeyen</th>}<th className="p-2 text-right">Tutar</th><th className="p-2">Kart</th><th className="p-2">Tarih</th><th className="p-2">Durum</th></tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id} className="border-t border-slate-100">
                      <td className="p-2 font-mono">{p.refNo}</td>
                      <td className="p-2">{p.targetNo}</td>
                      {isOfficer && <td className="p-2">{p.payerName}</td>}
                      <td className="p-2 text-right font-mono font-semibold">{fmt(p.amount)} TL</td>
                      <td className="p-2 font-mono">{p.cardLast4 ? '•••• ' + p.cardLast4 : '-'}</td>
                      <td className="p-2 font-mono">{p.paidAt || p.createdAt?.slice(0, 16)}</td>
                      <td className="p-2">{statusBadge(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {payments.some(p => p.status === 'ODENDI') && !isOfficer && <p className="mt-2 text-emerald-700 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />Ödemeniz laboratuvara otomatik iletilir; ayrıca dekont yüklemenize gerek yoktur.</p>}
        </div>
      </div>
    </div>
  );
};
