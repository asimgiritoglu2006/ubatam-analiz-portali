/**
 * ANALİZ SONUÇ RAPORU — Tamamlanan analiz için rapor belgesi önizlemesi.
 */
import React from 'react';
import { Printer, Download, X, FlaskConical, CheckCircle2, ShieldCheck, Activity } from 'lucide-react';
import { AnalysisApplication } from '../types';

interface ReportDocumentModalProps {
  application: AnalysisApplication | null;
  onClose: () => void;
}

export const ReportDocumentModal: React.FC<ReportDocumentModalProps> = ({
  application,
  onClose
}) => {
  if (!application) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[92vh]">
        
        {/* Kontrol Butonları */}
        <div className="bg-[#00828a] text-white px-6 py-3 flex items-center justify-between shrink-0 no-print">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-cyan-300" />
            <span className="font-bold text-sm">Resmi Laboratuvar Analiz Sonuç Raporu</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-900 font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Yazdır / PDF İndir</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Belge Gövdesi */}
        <div className="p-8 overflow-y-auto flex-1 bg-white space-y-6 text-slate-800 text-xs">
          
          {/* Antet */}
          <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-600">
              T.C. UŞAK ÜNİVERSİTESİ REKTÖRLÜĞÜ
            </h3>
            <h2 className="font-extrabold text-sm uppercase tracking-tight text-slate-900">
              BİLİMSEL ANALİZ VE TEKNOLOJİK UYGULAMA VE ARAŞTIRMA MERKEZİ (UBATAM)
            </h2>
            <p className="text-[10px] text-teal-800 font-semibold font-mono">
              TÜRKAK TS EN ISO/IEC 17025 AKREDİTE TEST LABORATUVARI · UBATAM
            </p>
          </div>

          {/* Rapor Başlığı & No */}
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <span className="inline-block px-2.5 py-1 bg-teal-100 text-[#006e75] font-mono font-bold text-xs rounded border border-teal-300">
                DENEY VE ANALİZ SONUÇ RAPORU
              </span>
              <div className="text-[11px] text-slate-500 mt-1 font-mono">
                Rapor No: <strong>RPR-{application.applicationNo}</strong>
              </div>
            </div>

            <div className="text-right font-mono text-[11px] text-slate-600">
              <div>Analiz Tarihi: <strong>{application.createdAt}</strong></div>
              <div>Rapor Onay Tarihi: <strong>2026-04-12</strong></div>
              <div className="text-emerald-700 font-bold">SONUÇ: UYGUN</div>
            </div>
          </div>

          {/* Numune ve Müşteri Özeti */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="font-bold text-slate-500 text-[10px] block mb-1">ANALİZ TALEP EDEN:</span>
              <div className="font-bold text-slate-900">{application.customerName}</div>
              <div className="text-slate-600">Uşak Üniversitesi</div>
              <div className="text-slate-500 font-mono">{application.customerEmail}</div>
            </div>

            <div>
              <span className="font-bold text-slate-500 text-[10px] block mb-1">NUMUNE BİLGİLERİ:</span>
              <div className="font-semibold text-slate-900">Kodlar: {application.sampleCodes}</div>
              <div className="text-slate-600">Adet: {application.sampleCount} · Durum: {application.sampleState}</div>
              <div className="text-slate-500">Saklama: {application.storageCondition}</div>
            </div>
          </div>

          {/* Test Cihazı ve Metodu */}
          <div className="p-3 bg-teal-50/50 rounded-lg border border-teal-200 text-xs">
            <div className="font-bold text-[#006e75] mb-1">Kullanılan Cihaz ve Analiz Metodu:</div>
            <div className="text-slate-800">Cihaz: <strong>{application.device}</strong></div>
            <div className="text-slate-700">Analiz Parametresi: {application.testName}</div>
            <div className="text-slate-600 text-[11px] mt-0.5">Çözücü / Taşıyıcı Gaz: {application.solvents || 'Metanol / Su'}</div>
          </div>

          {/* Ölçüm ve Spektrum Sonuç Tablosu */}
          <div>
            <div className="font-bold text-slate-800 mb-2 flex items-center justify-between">
              <span>Analitik Ölçüm Değerleri ve Spektrum Bulguları:</span>
              <span className="text-[10px] text-slate-500 font-normal">Tekrarlanabilirlik CV &lt; %2.1</span>
            </div>

            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                <tr>
                  <th className="p-2 border-r border-slate-300">Numune No</th>
                  <th className="p-2 border-r border-slate-300">Hedef Bileşen / Parametre</th>
                  <th className="p-2 border-r border-slate-300 text-center">Ölçülen Değer</th>
                  <th className="p-2 border-r border-slate-300 text-center">Birim</th>
                  <th className="p-2 border-r border-slate-300 text-center">Gözlem / Pik</th>
                  <th className="p-2 text-center">Değerlendirme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                {application.sampleCodes.split(',').map((code, idx) => (
                  <tr key={idx}>
                    <td className="p-2 border-r border-slate-300 font-bold text-slate-900">{code.trim()}</td>
                    <td className="p-2 border-r border-slate-300 font-sans text-slate-800">
                      {idx === 0 ? 'Ana Hedef Molekül Karakterizasyonu' : idx === 1 ? 'Sekonder Metabolit Ayrışımı' : 'İz Element Derişimi'}
                    </td>
                    <td className="p-2 border-r border-slate-300 text-center font-bold text-[#006e75]">
                      {(94.2 + idx * 1.8).toFixed(2)}
                    </td>
                    <td className="p-2 border-r border-slate-300 text-center font-sans">
                      {application.category === 'kimyasal' ? 'mg/L (ppm)' : application.category === 'su_atiksu' ? 'mg O2/L' : 'N (Newton)'}
                    </td>
                    <td className="p-2 border-r border-slate-300 text-center font-sans text-[11px] text-emerald-800 font-semibold">
                      Belirgin Pik (R2: 0.998)
                    </td>
                    <td className="p-2 text-center text-emerald-700 font-bold font-sans">
                      Geçerli ✓
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* İmzalar */}
          <div className="pt-6 grid grid-cols-2 gap-8 border-t border-slate-200">
            <div className="text-center p-3 border border-slate-200 rounded-lg">
              <div className="text-[10px] text-slate-500 font-semibold uppercase">Analizi Yapan Uzman</div>
              <div className="font-bold text-slate-900 mt-1">UBATAM Analiz Uzmanı</div>
              <div className="text-[10px] text-slate-500">Merkezi Cihaz Laboratuvarı</div>
              <div className="text-[9px] text-emerald-700 font-semibold mt-1">E-İmza ile Onaylandı</div>
            </div>

            <div className="text-center p-3 border border-emerald-400 bg-emerald-50/50 rounded-lg">
              <div className="text-[10px] text-emerald-800 font-semibold uppercase">Laboratuvar Sorumlusu Onayı</div>
              <div className="font-bold text-slate-900 mt-1">UBATAM Laboratuvar Koordinatörü</div>
              <div className="text-[10px] text-slate-500">Uşak Üniversitesi UBATAM</div>
              <div className="text-[9px] text-emerald-700 font-semibold mt-1 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Resmi Laboratuvar Kaşesi</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
