/**
 * RESMÎ PROFORMA FATURA (A4) — Onaylı teklifi tek A4 sayfaya sığacak şekilde gösterir ve yazdırır.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, FlaskConical, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ProformaRequest } from '../types';
import { BANK_DETAILS } from '../data/mockData';

interface ProformaDocumentModalProps {
  proforma: ProformaRequest | null;
  onClose: () => void;
}

const fmt = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

// 210 x 297 mm'lik A4 sayfası. Hem ekranda önizleme hem yazdırma için aynı bileşen kullanılır.
const ProformaSheet: React.FC<{ proforma: ProformaRequest; className?: string }> = ({ proforma, className = '' }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    const fit = () => {
      const el = contentRef.current;
      if (!el || !el.parentElement || !el.parentElement.clientHeight) return;
      el.style.zoom = '1';
      const available = el.parentElement.clientHeight - 2 * (10 * 96 / 25.4);
      const next = Math.min(1, (available - 2) / el.scrollHeight);
      el.style.zoom = String(next);
      setZoom(next);
    };
    fit();
    document.fonts.ready.then(fit);
    window.addEventListener('beforeprint', fit);
    return () => window.removeEventListener('beforeprint', fit);
  }, [proforma]);

  return (
    <div
      className={`a4-sheet bg-white ${className}`}
      style={{
        width: '210mm',
        height: '297mm',
        padding: '10mm',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      <div
        ref={contentRef}
        className="flex flex-col shrink-0 text-slate-800 text-[10px] leading-snug"
        style={{ zoom }}
      >
        {/* Resmi Başlık Anteti */}
        <div className="border-b-2 border-slate-800 pb-2 text-center space-y-0.5">
          <h3 className="font-bold text-[10px] uppercase tracking-wider text-slate-600">
            T.C. UŞAK ÜNİVERSİTESİ REKTÖRLÜĞÜ
          </h3>
          <h2 className="font-extrabold text-[12px] uppercase tracking-tight text-slate-900">
            BİLİMSEL ANALİZ VE TEKNOLOJİK UYGULAMA VE ARAŞTIRMA MERKEZİ (UBATAM)
          </h2>
          <p className="text-[9px] text-slate-500 font-medium">
            Döner Sermaye İşletme Müdürlüğü · UBATAM Laboratuvar Yönetim Portalı
          </p>
        </div>

        {/* Belge Türü */}
        <div className="flex items-start justify-between border-b pb-2 mt-2">
          <div>
            <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-800 font-mono font-bold text-[10px] rounded border border-slate-300">
              PROFORMA FATURA / FİYAT TEKLİFİ
            </span>
            <div className="text-[10px] text-slate-500 mt-1 font-mono">
              Belge No: <strong>{proforma.proformaNo}</strong>
            </div>
          </div>
          <div className="text-right space-y-0.5 font-mono text-[10px]">
            <div>Düzenlenme: <strong>{proforma.createdAt}</strong></div>
            <div>Geçerlilik: <strong>30 Gün</strong></div>
            <div className="text-emerald-700 font-bold flex items-center justify-end gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>ONAYLANMIŞ TEKLİF</span>
            </div>
          </div>
        </div>

        {/* Müşteri ve Proje Bilgileri */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px] block mb-0.5">
              TALEP EDEN BİLGİLERİ:
            </span>
            <div className="font-bold text-[11px] text-slate-900">{proforma.customerName || 'Belirtilmedi'}</div>
            <div className="text-slate-600">{proforma.institution || 'Uşak Üniversitesi'}</div>
            <div className="text-slate-500 font-mono">{proforma.customerEmail || '-'} · {proforma.customerPhone || '-'}</div>
          </div>
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px] block mb-0.5">
              PROJE & FATURA BİLGİLERİ:
            </span>
            <div className="font-bold text-slate-900">Proje Türü: {proforma.projectType}</div>
            <div className="text-slate-600">Proje Kodu: {proforma.items[0]?.projectCode || 'Kurum BAP / TÜBİTAK'}</div>
            <div className="text-slate-500">Vergi Dairesi: Uşak Vergi Dairesi Müdürlüğü</div>
          </div>
        </div>

        {/* Kalemler Tablosu */}
        <div className="mt-2">
          <table className="w-full text-left text-[9.5px] border border-slate-300 border-collapse">
            <thead className="bg-slate-100 text-slate-700 font-bold">
              <tr>
                <th className="p-1 border border-slate-300 w-7 text-center">S.No</th>
                <th className="p-1 border border-slate-300">Analiz / Cihaz Açıklaması</th>
                <th className="p-1 border border-slate-300 text-center">Birim / Adet</th>
                <th className="p-1 border border-slate-300 text-right">Birim Fiyat</th>
                <th className="p-1 border border-slate-300 text-right">İskonto</th>
                <th className="p-1 border border-slate-300 text-right">Net Tutar</th>
              </tr>
            </thead>
            <tbody>
              {proforma.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="p-1 border border-slate-300 font-mono text-center">{idx + 1}</td>
                  <td className="p-1 border border-slate-300">
                    <div className="font-bold text-slate-900">{item.testName}</div>
                    <div className="text-[8.5px] text-slate-500 font-mono">{item.device}</div>
                    {item.customNote && <div className="text-[8.5px] text-slate-600 italic">Not: {item.customNote}</div>}
                  </td>
                  <td className="p-1 border border-slate-300 text-center font-mono font-semibold">
                    {item.quantity} {item.unitType}
                  </td>
                  <td className="p-1 border border-slate-300 text-right font-mono tabular-nums">
                    {fmt(item.unitPrice)} TL
                  </td>
                  <td className="p-1 border border-slate-300 text-right font-mono text-amber-900 tabular-nums">
                    {item.discountAmount > 0 ? `-%${Math.round(item.discountRate * 100)} (${fmt(item.discountAmount)} TL)` : '-'}
                  </td>
                  <td className="p-1 border border-slate-300 text-right font-mono font-bold tabular-nums text-slate-900">
                    {fmt(item.netPrice)} TL
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Toplamlar */}
        <div className="flex justify-end mt-2">
          <div className="w-64 space-y-1 border border-slate-300 p-2 bg-slate-50 rounded-lg text-[10px]">
            <div className="flex justify-between text-slate-600">
              <span>Ara Toplam:</span>
              <span className="font-mono tabular-nums font-semibold">{fmt(proforma.subtotal)} TL</span>
            </div>
            {proforma.totalDiscount > 0 && (
              <div className="flex justify-between text-amber-800 font-semibold">
                <span>Toplam İskonto:</span>
                <span className="font-mono tabular-nums">-{fmt(proforma.totalDiscount)} TL</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>KDV Tutarı (%20):</span>
              <span className="font-mono tabular-nums font-semibold">{fmt(proforma.taxAmount)} TL</span>
            </div>
            <div className="pt-1.5 border-t border-slate-300 flex justify-between text-[11px] font-bold text-slate-900">
              <span>GENEL TOPLAM:</span>
              <span className="font-mono text-[12px] text-[#006e75] tabular-nums">{fmt(proforma.grandTotal)} TL</span>
            </div>
          </div>
        </div>

        {/* Ödeme Bilgileri (IBAN + Online) */}
        <div className="mt-2 p-2 bg-slate-100 rounded-lg text-[9.5px] space-y-0.5 text-slate-600 border border-slate-200">
          <div className="font-bold text-slate-800">ÖDEME BİLGİLERİ (DÖNER SERMAYE):</div>
          <div>Banka: <strong>{BANK_DETAILS.bankName}</strong> · Şube: {BANK_DETAILS.branch}</div>
          <div>IBAN: <strong className="font-mono text-slate-900">{BANK_DETAILS.iban}</strong></div>
          <div className="text-amber-900 font-medium">Açıklama: {proforma.proformaNo} {proforma.customerName}</div>
          <div>Online ödeme: UBATAM portalı → <strong>Banka Hesap Bilgilerimiz → Online Ödeme</strong> (kredi / banka kartı)</div>
        </div>

        {/* İmza & Onay (sayfanın altına yaslı) */}
        <div className="mt-auto pt-3 flex items-end justify-between border-t border-slate-200">
          <div className="space-y-0.5 text-slate-500 text-[9px] max-w-[110mm]">
            <p>İşbu proforma fatura UBATAM sistemi üzerinden elektronik olarak düzenlenmiş ve yetkili memur tarafından onaylanmıştır.</p>
          </div>
          <div className="text-center p-2 border border-emerald-400 bg-emerald-50 rounded-lg min-w-[52mm]">
            <div className="text-[9px] font-bold text-emerald-800 uppercase tracking-wider">UBATAM MEMUR ONAYI</div>
            <div className="font-bold text-[10px] text-slate-900 mt-0.5">
              {proforma.approvedBy || '-'}
            </div>
            <div className="text-[9px] text-slate-500 font-mono">
              Onay: {proforma.approvedAt || proforma.createdAt}
            </div>
            {proforma.approvedSignature && (
              <img src={proforma.approvedSignature} alt="Memur imzası" style={{ height: '12mm', margin: '2px auto 0', objectFit: 'contain' }} />
            )}
            <div className="mt-0.5 text-[8.5px] text-emerald-700 font-semibold flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Elektronik Onaylı</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProformaDocumentModal: React.FC<ProformaDocumentModalProps> = ({
  proforma,
  onClose
}) => {
  const isOpen = Boolean(proforma);

  // Belge açıkken yazdırmada sadece A4 sayfası basılsın (menü, üst bar vb. gizlenir)
  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('printing-proforma');
    return () => {
      document.body.classList.remove('printing-proforma');
    };
  }, [isOpen]);

  if (!proforma) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in no-print">
        <div className="w-full max-w-[236mm] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">

          {/* Kontrol Butonları */}
          <div className="bg-[#005a60] text-white px-6 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-cyan-300" />
              <span className="font-bold text-sm">Resmi UBATAM Proforma Fatura Belgesi (A4)</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-900 font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Yazdır / PDF Olarak Kaydet</span>
              </button>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Ekran önizlemesi: gerçek A4 ölçüsünde sayfa */}
          <div className="flex-1 overflow-auto bg-slate-300 p-4">
            <div className="mx-auto shadow-xl" style={{ width: '210mm' }}>
              <ProformaSheet proforma={proforma} />
            </div>
          </div>
        </div>
      </div>

      {/* Yazdırma için ayrı A4 kopyası (ekranda görünmez, sadece yazdırırken kullanılır) */}
      {createPortal(
        <div className="print-portal">
          <ProformaSheet proforma={proforma} />
        </div>,
        document.body
      )}
    </>
  );
};
