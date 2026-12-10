/**
 * ANALİZ TALEP FORMU (P.02-FR.01) PENCERESİ
 * Başvurudaki bilgileri resmî form düzeninde gösterir ve yazdırır.
 * Memur sağdaki panelden numuneyi KABUL / RED eder; red için açıklama zorunludur.
 */
import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { AnalysisApplication, Kapsam, NumuneKabul } from '../types';
import { DocHeader, DocumentModal, box } from './OfficialDocument';
import { saveSampleIntake } from '../services/api';
import { SignatureUpload, SignatureImage } from './SignatureUpload';

interface Props {
  application: AnalysisApplication | null;
  canDecide: boolean;
  /** İmza resmi yükleme yalnızca admin içindir */
  isAdmin: boolean;
  onClose: () => void;
  onIntakeSaved: (id: string, intake: NumuneKabul) => void;
}

const KAPSAM: { key: Kapsam; label: string }[] = [
  { key: 'CEVRE', label: 'Çevre' },
  { key: 'AKREDITE', label: 'Akredite' },
  { key: 'AKREDITE_DEGIL', label: 'Analiz (Akredite olmayan)' }
];

export const TalepFormuModal: React.FC<Props> = ({ application, canDecide, isAdmin, onClose, onIntakeSaved }) => {
  const [decision, setDecision] = useState<'KABUL' | 'RED'>('KABUL');
  const [reason, setReason] = useState('');
  const [approved, setApproved] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDecision('KABUL'); setReason(''); setError('');
    setApproved(application?.talepFormu?.parametreler.map(p => p.parametre) || []);
  }, [application?.id]);

  if (!application) return null;
  const t = application.talepFormu;
  const k = application.numuneKabul;

  // Memurun kabul/red kararını sunucuya gönderir (api/applications.php → intake)
  const save = async () => {
    setBusy(true); setError('');
    const res = await saveSampleIntake(application.id, decision, reason.trim(), decision === 'KABUL' ? approved : []);
    setBusy(false);
    if (!res.success) { setError(res.error || 'Kaydedilemedi.'); return; }
    onIntakeSaved(application.id, res.numuneKabul);
  };

  // Resmî formun A4 görünümü: Müşteri, Fatura, Numune Bilgileri, Müşteri Talepleri ve imza alanı
  const page = (
    <div className="doc-page">
      <DocHeader code="P.02-FR.01" title="ANALİZ TALEP FORMU" page={1} pages={1}
        extra={<tr><td colSpan={2}>Başvuru No: <strong>{application.applicationNo}</strong> · Deney: {application.testName}</td><td>Tarih: {application.createdAt.slice(0, 10)}</td></tr>} />

      {!t && (
        <p style={{ padding: '6px', border: '1px dashed #94a3b8', marginBottom: '8px' }}>
          Bu başvuru, Analiz Talep Formu alanları eklenmeden önce oluşturulmuştur. Aşağıda yalnızca mevcut bilgiler gösterilir.
        </p>
      )}

      <table className="doc-table mb-2">
        <tbody>
          <tr><th colSpan={4}>Müşteri Bilgileri</th></tr>
          <tr><td style={{ width: '22%' }}>Müşteri Adı</td><td colSpan={3}>{t?.musteri.ad || application.customerName}</td></tr>
          <tr><td>Adresi</td><td colSpan={3}>{t?.musteri.adres || '-'}</td></tr>
          <tr><td>Tel/Fax/Gsm</td><td>{t?.musteri.telefon || '-'}</td><td style={{ width: '18%' }}>Yetkili Kişi</td><td>{t?.musteri.yetkili || '-'}</td></tr>
          <tr><td>E-posta</td><td colSpan={3}>{application.customerEmail}</td></tr>
        </tbody>
      </table>

      <table className="doc-table mb-2">
        <tbody>
          <tr><th colSpan={4}>Fatura Bilgileri</th></tr>
          <tr><td style={{ width: '22%' }}>Kişi Adı / T.C Kimlik No</td><td colSpan={3}>{t ? `${t.fatura.kisiAdi}${t.fatura.tcKimlik ? ' / ' + t.fatura.tcKimlik : ''}` : '-'}</td></tr>
          <tr><td>Vergi Dairesi / Vergi No</td><td colSpan={3}>{t?.fatura.vergiDairesi ? `${t.fatura.vergiDairesi} / ${t.fatura.vergiNo}` : '-'}</td></tr>
          <tr><td>Fatura Adresi</td><td colSpan={3}>{t?.fatura.adres || '-'}</td></tr>
        </tbody>
      </table>

      <table className="doc-table mb-2">
        <tbody>
          <tr><th colSpan={6}>Numune Bilgileri</th></tr>
          <tr>
            <td style={{ width: '13%' }}>Cinsi</td><td>{t?.numune.cinsi || application.sampleState}</td>
            <td style={{ width: '13%' }}>Alındığı Yer</td><td>{t?.numune.alindigiYer || '-'}</td>
            <td style={{ width: '11%' }}>Ambalaj</td><td>{t?.numune.ambalaj || '-'}</td>
          </tr>
          <tr>
            <td>Miktar</td><td>{t?.numune.miktar || `${application.sampleCount} adet`}</td>
            <td>Teslim Şekli</td><td colSpan={3}>{t?.numune.teslimSekli || '-'}</td>
          </tr>
          <tr>
            <td>Kabul</td><td>{box(k?.durum === 'KABUL')}</td>
            <td>Red</td><td>{box(k?.durum === 'RED')}</td>
            <td colSpan={2}>{k ? `${k.personel} · ${k.tarih}` : 'Numune kabul bekleniyor'}</td>
          </tr>
          <tr><td>Red Edilme Açıklaması</td><td colSpan={5}>{k?.durum === 'RED' ? k.aciklama : ''}</td></tr>
        </tbody>
      </table>

      <table className="doc-table mb-2">
        <thead>
          <tr><th colSpan={6}>Müşteri Talepleri</th></tr>
          <tr>
            <th rowSpan={2}>Parametre</th><th rowSpan={2}>Metot</th>
            <th colSpan={3} style={{ textAlign: 'center' }}>Kapsam</th><th rowSpan={2} style={{ width: '9%', textAlign: 'center' }}>Onay</th>
          </tr>
          <tr>{KAPSAM.map(x => <th key={x.key} style={{ width: '11%', textAlign: 'center', fontSize: '8.5px' }}>{x.label}</th>)}</tr>
        </thead>
        <tbody>
          {(t?.parametreler || [{ parametre: application.testName, metot: '-', kapsam: 'AKREDITE' as Kapsam }]).map((p, i) => (
            <tr key={i}>
              <td>{p.parametre}</td><td>{p.metot}</td>
              {KAPSAM.map(x => <td key={x.key} style={{ textAlign: 'center' }}>{p.kapsam === x.key ? '✕' : ''}</td>)}
              <td style={{ textAlign: 'center' }}>{k?.durum === 'KABUL' && k.onayliParametreler.includes(p.parametre) ? '✓' : ''}</td>
            </tr>
          ))}
          <tr><td>Açıklama:</td><td colSpan={5}>{t?.aciklama || application.customNotes || ''}</td></tr>
        </tbody>
      </table>

      <p style={{ marginTop: '6px', fontWeight: 600 }}>Oluşturulan raporlarda sonuçlar bağlamındaki talepler;</p>
      <p>Ölçüm Belirsizliği &nbsp; {box(!!t?.olcumBelirsizligi)} E &nbsp; {box(!!t && !t.olcumBelirsizligi)} H</p>
      <p>Uygunluk Beyanı &nbsp;&nbsp;&nbsp; {box(!!t?.uygunlukBeyani)} E &nbsp; {box(!!t && !t.uygunlukBeyani)} H</p>

      <table style={{ width: '100%', marginTop: '18mm', textAlign: 'center' }}>
        <tbody>
          <tr><td style={{ fontWeight: 700 }}>Numune Kabul Personeli</td><td style={{ fontWeight: 700 }}>Müşteri</td></tr>
          <tr><td>{k?.personel || ''}</td><td>{t?.musteri.yetkili || t?.musteri.ad || application.customerName}</td></tr>
          {/* Personel: admin imza resmi (numune kabulde belgeye kopyalanır). Müşteri: portal üzerinden elektronik başvuru */}
          <tr>
            <td style={{ paddingTop: '3mm' }}><SignatureImage src={k?.imza} /></td>
            <td style={{ paddingTop: '3mm', color: '#047857', fontWeight: 600, fontSize: '9px' }}>✓ Portal üzerinden elektronik olarak başvurulmuştur</td>
          </tr>
          <tr><td style={{ color: '#64748b' }}>İmza</td><td style={{ color: '#64748b' }}>İmza</td></tr>
        </tbody>
      </table>
    </div>
  );

  // Sağ panel: memura kabul/red kontrolleri, müşteriye numune durumu gösterilir
  const side = canDecide ? (
    <div className="space-y-3">
      <h3 className="font-bold text-slate-900 text-sm">Numune Kabul / Red</h3>
      {k && (
        <div className={`p-2 rounded-lg border ${k.durum === 'KABUL' ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'}`}>
          Kayıtlı karar: <strong>{k.durum === 'KABUL' ? 'Kabul edildi' : 'Red edildi'}</strong> · {k.personel} · {k.tarih}
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={() => setDecision('KABUL')} className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1 border ${decision === 'KABUL' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white border-slate-300'}`}><CheckCircle2 className="w-4 h-4" />Kabul</button>
        <button onClick={() => setDecision('RED')} className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1 border ${decision === 'RED' ? 'bg-red-600 text-white border-red-700' : 'bg-white border-slate-300'}`}><XCircle className="w-4 h-4" />Red</button>
      </div>
      {decision === 'KABUL' ? (
        <div className="space-y-1">
          <p className="font-semibold text-slate-700">Onaylanan parametreler:</p>
          {(t?.parametreler || []).map(p => (
            <label key={p.parametre} className="flex items-center gap-2">
              <input type="checkbox" checked={approved.includes(p.parametre)} onChange={(e) => setApproved(e.target.checked ? [...approved, p.parametre] : approved.filter(x => x !== p.parametre))} />
              <span>{p.parametre}</span>
            </label>
          ))}
        </div>
      ) : (
        <label className="block">
          <span className="font-semibold text-slate-700">Red edilme açıklaması *</span>
          <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Örn: Numune miktarı yetersiz, ambalaj uygun değil" className="mt-1 w-full p-2 border border-slate-300 rounded-lg" />
        </label>
      )}
      {error && <div className="p-2 rounded-lg bg-red-50 text-red-800 border border-red-200 flex gap-1"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</div>}
      {isAdmin && (
        <>
          <SignatureUpload />
          <p className="text-[11px] text-slate-500">Kayıtlı imzanız, kararı kaydettiğinizde forma "Numune Kabul Personeli" imzası olarak eklenir.</p>
        </>
      )}
      <button disabled={busy} onClick={save} className="w-full py-2 rounded-lg bg-[#00828a] hover:bg-[#006e75] text-white font-bold flex items-center justify-center gap-1 disabled:opacity-60">
        {busy && <Loader2 className="w-4 h-4 animate-spin" />}Kararı Kaydet
      </button>
    </div>
  ) : (
    <div className="space-y-2 text-slate-600">
      <h3 className="font-bold text-slate-900 text-sm">Numune durumu</h3>
      {k ? (
        <p className={k.durum === 'KABUL' ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
          {k.durum === 'KABUL' ? 'Numuneniz kabul edildi.' : `Numuneniz red edildi: ${k.aciklama}`}
        </p>
      ) : <p>Numuneniz laboratuvara ulaştığında numune kabul personeli bu formu onaylayacaktır.</p>}
    </div>
  );

  return <DocumentModal open title={`Analiz Talep Formu (P.02-FR.01) · ${application.applicationNo}`} onClose={onClose} pages={page} side={side} />;
};
