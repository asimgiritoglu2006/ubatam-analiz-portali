/**
 * RESMÎ BELGE ALTYAPISI — Tüm UBATAM formları için ortak üst bilgi (doküman no, sayfa) ve
 * ekranda önizleme + "Yazdır / PDF" yapan pencere. Yazdırırken yalnızca belge sayfaları basılır.
 */
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, FileText } from 'lucide-react';

/** UBATAM resmî form üst bilgisi: kurum adı + form kodu / revizyon + sayfa */
export const DocHeader: React.FC<{ code: string; title: string; page: number; pages: number; extra?: React.ReactNode }> = ({ code, title, page, pages, extra }) => (
  <table className="doc-table mb-3" style={{ fontSize: '9.5px' }}>
    <tbody>
      <tr>
        <td rowSpan={2} style={{ width: '24%', textAlign: 'center', verticalAlign: 'middle' }}>
          <div style={{ fontWeight: 800, fontSize: '15px', color: '#00666d', letterSpacing: '1px' }}>UBATAM</div>
          <div style={{ fontSize: '8px', color: '#475569' }}>Uşak Üniversitesi</div>
        </td>
        <td style={{ textAlign: 'center', fontWeight: 700 }}>UBATAM ÖLÇÜM VE ANALİZ LABORATUVARI</td>
        <td style={{ width: '22%' }}>Doküman No: <strong>{code}</strong></td>
      </tr>
      <tr>
        <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '12px' }}>{title}</td>
        <td>Sayfa: <strong>{page} / {pages}</strong></td>
      </tr>
      {extra}
    </tbody>
  </table>
);

/** Ekranda önizleme + "Yazdır / PDF" ile yalnızca belge sayfalarını basan modal */
// Belge penceresi açıkken body'ye "printing-doc" sınıfı eklenir; index.css yazdırmada yalnızca belgeyi gösterir
export const DocumentModal: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  pages: React.ReactNode;
  side?: React.ReactNode;
}> = ({ open, title, onClose, pages, side }) => {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('printing-doc');
    return () => document.body.classList.remove('printing-doc');
  }, [open]);

  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/80 backdrop-blur-sm no-print">
        <div className="w-full max-w-[1100px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
          <div className="bg-[#005a60] text-white px-5 py-3 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-5 h-5 text-cyan-300 shrink-0" />
              <span className="font-bold text-sm truncate">{title}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => window.print()} className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-900 font-bold rounded-lg text-xs flex items-center gap-1.5">
                <Printer className="w-4 h-4" /><span>Yazdır / PDF</span>
              </button>
              <button onClick={onClose} aria-label="Kapat" className="p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
          </div>
          <div className="flex-1 overflow-auto flex flex-col lg:flex-row min-h-0">
            <div className="flex-1 overflow-auto bg-slate-300 p-4">
              <div className="mx-auto shadow-xl" style={{ width: '210mm' }}>{pages}</div>
            </div>
            {side && <aside className="lg:w-80 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-auto bg-slate-50 text-xs">{side}</aside>}
          </div>
        </div>
      </div>
      {createPortal(<div className="doc-portal">{pages}</div>, document.body)}
    </>
  );
};

export const fmtTL = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
export const box = (on: boolean) => (on ? '☒' : '☐');
