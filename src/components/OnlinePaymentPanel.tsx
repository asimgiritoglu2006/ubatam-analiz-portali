import React, { useMemo, useState } from 'react';
import { CreditCard, Lock, CheckCircle2, AlertCircle, Loader2, Receipt, ShieldCheck } from 'lucide-react';
import { AnalysisApplication, Payment, ProformaRequest } from '../types';

export interface PayRequest {
  targetType: Payment['targetType'];
  targetId?: string;
  targetNo: string;
  amount: number;
  payerName: string;
  cardLast4: string;
}

interface OnlinePaymentPanelProps {
  proformas: ProformaRequest[];
  applications: AnalysisApplication[];
  payments: Payment[];
  onPay: (req: PayRequest) => Payment;
}

interface PayTarget {
  key: string;
  kind: Payment['targetType'];
  id?: string;
  no: string;
  label: string;
  amount: number;
}

const fmt = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Luhn algoritması: kart numarasının biçim doğrulaması
const luhnValid = (num: string): boolean => {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = parseInt(num[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};

export const OnlinePaymentPanel: React.FC<OnlinePaymentPanelProps> = ({
  proformas,
  applications,
  payments,
  onPay
}) => {
  const [targetKey, setTargetKey] = useState<string>('');
  const [manualAmount, setManualAmount] = useState<string>('');
  const [manualRef, setManualRef] = useState<string>('');
  const [holder, setHolder] = useState('');
  const [cardNo, setCardNo] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [stage, setStage] = useState<'form' | 'processing' | 'success'>('form');
  const [receipt, setReceipt] = useState<Payment | null>(null);

  const isPaid = (kind: Payment['targetType'], id?: string) =>
    payments.some(p => p.targetType === kind && p.targetId === id);

  // Ödenebilir kalemler: onaylı proformalar + proformasız analizler
  const targets: PayTarget[] = useMemo(() => {
    const list: PayTarget[] = [];
    proformas
      .filter(p => p.status === 'ONAYLANDI' && !isPaid('PROFORMA', p.id))
      .forEach(p =>
        list.push({
          key: 'PRF:' + p.id,
          kind: 'PROFORMA',
          id: p.id,
          no: p.proformaNo,
          label: `Proforma ${p.proformaNo} (${p.items.length} kalem)`,
          amount: p.grandTotal
        })
      );
    applications
      .filter(a => !a.proformaId && a.totalPrice > 0 && !isPaid('ANALIZ', a.id))
      .forEach(a =>
        list.push({
          key: 'ANL:' + a.id,
          kind: 'ANALIZ',
          id: a.id,
          no: a.applicationNo,
          label: `Analiz ${a.applicationNo} - ${a.testName}`,
          amount: a.totalPrice
        })
      );
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proformas, applications, payments]);

  const selected = targets.find(t => t.key === targetKey);
  const isManual = targetKey === 'MANUAL';
  const amount = isManual ? parseFloat(manualAmount.replace(',', '.')) || 0 : selected?.amount || 0;

  const handleCardNo = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 16);
    setCardNo(digits.replace(/(.{4})/g, '$1 ').trim());
  };

  const handleExpiry = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    setExpiry(digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits);
  };

  const validate = (): string => {
    if (!isManual && !selected) return 'Lütfen ödeme yapılacak proforma veya analizi seçiniz.';
    if (isManual) {
      if (!(amount > 0)) return 'Lütfen geçerli bir tutar giriniz.';
      if (!manualRef.trim()) return 'Lütfen proforma / analiz numarasını veya açıklamayı giriniz.';
    }
    if (holder.trim().length < 3) return 'Kart üzerindeki ad soyad giriniz.';
    const digits = cardNo.replace(/\s/g, '');
    if (digits.length !== 16 || !luhnValid(digits)) return 'Kart numarası geçersiz görünüyor.';
    const m = parseInt(expiry.slice(0, 2), 10);
    const y = 2000 + parseInt(expiry.slice(3, 5), 10);
    if (expiry.length !== 5 || m < 1 || m > 12) return 'Son kullanma tarihi AA/YY biçiminde olmalıdır.';
    const now = new Date();
    if (y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth() + 1)) return 'Kartın son kullanma tarihi geçmiş.';
    if (cvv.length < 3) return 'CVV kodunu giriniz.';
    return '';
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    setError(err);
    if (err) return;

    const last4 = cardNo.replace(/\s/g, '').slice(-4);
    const req: PayRequest = {
      targetType: isManual ? 'DIGER' : selected!.kind,
      targetId: isManual ? undefined : selected!.id,
      targetNo: isManual ? manualRef.trim() : selected!.no,
      amount,
      payerName: holder.trim(),
      cardLast4: last4
    };

    setStage('processing');
    // Kart bilgileri hemen temizlenir; hiçbir yerde saklanmaz
    setCardNo('');
    setCvv('');
    setExpiry('');
    setTimeout(() => {
      const p = onPay(req);
      setReceipt(p);
      setStage('success');
      setTargetKey('');
      setManualAmount('');
      setManualRef('');
      setHolder('');
    }, 1800);
  };

  if (stage === 'processing') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-12 text-center space-y-3">
        <Loader2 className="w-10 h-10 text-[#00828a] mx-auto animate-spin" />
        <h3 className="text-sm font-bold text-slate-900">Ödemeniz işleniyor...</h3>
        <p className="text-xs text-slate-500">Lütfen sayfayı kapatmayınız.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Demo uyarısı */}
      <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3 text-xs text-amber-950">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">Gösterim sürümü:</span> Bu ekran online ödeme akışının arayüzüdür. Gerçek kart çekimi için bankanın veya bir ödeme kuruluşunun
          (3D Secure sanal POS) entegrasyonu gerekir; şu an hiçbir tutar tahsil edilmez. Kart bilgileri kaydedilmez, sadece son 4 hane ödeme kaydında tutulur.
          Deneme için geçerli test kartı: <span className="font-mono font-bold">4242 4242 4242 4242</span> (ileri bir tarih ve herhangi bir CVV).
        </div>
      </div>

      {stage === 'success' && receipt && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div className="text-xs text-emerald-900 leading-relaxed">
              <h3 className="text-sm font-bold text-emerald-950">Ödemeniz başarıyla alındı</h3>
              <p className="mt-1">
                Ödeme Referans No: <span className="font-mono font-bold">{receipt.refNo}</span> · Tutar:{' '}
                <span className="font-mono font-bold">{fmt(receipt.amount)} TL</span> · Kalem: <span className="font-mono font-bold">{receipt.targetNo}</span>{' '}
                · Kart: **** {receipt.cardLast4}
              </p>
              <p className="mt-1">Online ödemelerde banka dekontu yüklemenize gerek yoktur.</p>
            </div>
          </div>
          <button
            onClick={() => { setStage('form'); setReceipt(null); }}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold"
          >
            Yeni Ödeme Yap
          </button>
        </div>
      )}

      {stage === 'form' && (
        <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Ödeme kalemi */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#00828a]" />
              Ödenecek Kalem
            </h3>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Proforma / Analiz *</label>
              <select
                value={targetKey}
                onChange={(e) => setTargetKey(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
              >
                <option value="">Seçiniz...</option>
                {targets.map(t => (
                  <option key={t.key} value={t.key}>{t.label} - {fmt(t.amount)} TL</option>
                ))}
                <option value="MANUAL">Diğer (tutarı ben gireceğim)</option>
              </select>
              {targets.length === 0 && (
                <p className="mt-1 text-[11px] text-slate-500">Ödeme bekleyen onaylı proforma veya analiz bulunmuyor. "Diğer" seçeneğiyle tutar girebilirsiniz.</p>
              )}
            </div>

            {isManual && (
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tutar (TL) *</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                    placeholder="Örn: 1250,00"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Proforma / Analiz No veya Açıklama *</label>
                  <input
                    type="text"
                    value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    placeholder="Örn: PRF-2026-0123"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <span className="text-slate-600 font-semibold">Ödenecek Tutar</span>
              <span className="text-lg font-bold font-mono text-[#006e75] tabular-nums">{fmt(amount)} TL</span>
            </div>
          </div>

          {/* Kart bilgileri */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#00828a]" />
              Kart Bilgileri
              <span className="ml-auto text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Güvenli ödeme
              </span>
            </h3>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kart Üzerindeki Ad Soyad *</label>
              <input
                type="text"
                value={holder}
                onChange={(e) => setHolder(e.target.value)}
                autoComplete="cc-name"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg uppercase"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kart Numarası *</label>
              <input
                type="text"
                inputMode="numeric"
                value={cardNo}
                onChange={(e) => handleCardNo(e.target.value)}
                placeholder="0000 0000 0000 0000"
                autoComplete="cc-number"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono tracking-wider"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Son Kullanma (AA/YY) *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={expiry}
                  onChange={(e) => handleExpiry(e.target.value)}
                  placeholder="AA/YY"
                  autoComplete="cc-exp"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">CVV *</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="***"
                  autoComplete="cc-csc"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-300 rounded-lg text-red-800 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-[#00828a] hover:bg-[#006e75] text-white rounded-lg text-sm font-bold shadow-sm flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{fmt(amount)} TL Öde</span>
            </button>
          </div>
        </form>
      )}

      {/* Ödeme geçmişi */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Online Ödeme Geçmişim ({payments.length})</h3>
        </div>
        {payments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">Henüz online ödeme yapılmadı.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Referans No</th>
                  <th className="py-2.5 px-4">Kalem</th>
                  <th className="py-2.5 px-4">Tarih</th>
                  <th className="py-2.5 px-4">Kart</th>
                  <th className="py-2.5 px-4 text-right">Tutar</th>
                  <th className="py-2.5 px-4 text-center">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map(p => (
                  <tr key={p.id}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-800">{p.refNo}</td>
                    <td className="py-2.5 px-4 font-mono">{p.targetNo}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-500">{p.paidAt}</td>
                    <td className="py-2.5 px-4 font-mono">**** {p.cardLast4}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">{fmt(p.amount)} TL</td>
                    <td className="py-2.5 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">ÖDENDİ</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
