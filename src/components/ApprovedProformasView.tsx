/**
 * ONAYLANMIŞ PROFORMALAR — Memurun onayladığı teklifler. Buradan resmî proforma (A4) ve
 * P.02-FR-02 Teklif-Sözleşme formu açılır, teklif analiz başvurusuna dönüştürülebilir.
 */
import React from 'react';
import { 
  FileCheck2, 
  Printer, 
  Download, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  FlaskConical, 
  Building2,
  FileText,
  FileSignature
} from 'lucide-react';
import { ProformaRequest } from '../types';

interface ApprovedProformasViewProps {
  proformas: ProformaRequest[];
  onOpenDocument: (prf: ProformaRequest) => void;
  onConvertApplication: (prf: ProformaRequest) => void;
  onOpenContract: (prf: ProformaRequest) => void;
  onNavigateToRequest: () => void;
}

export const ApprovedProformasView: React.FC<ApprovedProformasViewProps> = ({
  proformas,
  onOpenDocument,
  onConvertApplication,
  onOpenContract,
  onNavigateToRequest
}) => {
  const approvedList = proformas.filter(p => p.status === 'ONAYLANDI');
  const pendingList = proformas.filter(p => p.status === 'ONAY_BEKLIYOR');

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Onaylanmış Proformalar
            </h1>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-300">
              Resmi Geçerli
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Laboratuvar yetkilisi tarafından onaylanan proforma tekliflerinizi buradan inceleyebilir, resmi antetli PDF olarak yazdırabilir veya tek tıkla analiz başvurusuna dönüştürebilirsiniz.
          </p>
        </div>

        <button
          onClick={onNavigateToRequest}
          className="px-3.5 py-2 bg-[#00828a] hover:bg-[#006e75] text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
        >
          + Yeni Proforma Talebi
        </button>
      </div>

      {/* Bekleyen Talepler Varsa Uyarı Kutusu */}
      {pendingList.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-700 shrink-0" />
            <div>
              <span className="font-bold">{pendingList.length} adet proforma talebiniz</span> şu anda laboratuvar memur onay havuzundadır. Memur onayladığında bu sayfada listelenecektir.
            </div>
          </div>
          <span className="font-mono font-semibold px-2 py-0.5 bg-amber-200 rounded text-[11px]">
            İncelemede
          </span>
        </div>
      )}

      {/* Onaylanmış Proforma Listesi */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Onaylanmış Proforma Teklifleri ({approvedList.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Resmi Proforma Belgeleri (KDV Dahil)
          </span>
        </div>

        {approvedList.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-slate-700">Henüz Onaylanmış Proforma Bulunmuyor</h4>
            <p className="text-xs text-slate-500 mt-1">
              "Proforma Talebi" sekmesinden talep oluşturabilirsiniz. Talebiniz memur onayından sonra buraya düşecektir.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Proforma No</th>
                  <th className="py-3 px-4">Proje Türü / Talep Eden</th>
                  <th className="py-3 px-4">İçerik (Cihazlar)</th>
                  <th className="py-3 px-4 text-right">Tutar & İskonto</th>
                  <th className="py-3 px-4">Onay Bilgisi</th>
                  <th className="py-3 px-4 text-center">Durum</th>
                  <th className="py-3 px-4 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {approvedList.map((prf) => (
                  <tr key={prf.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Proforma No */}
                    <td className="py-3.5 px-4 font-mono font-bold text-xs text-slate-900">
                      {prf.proformaNo}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        Oluşturma: {prf.createdAt.split(' ')[0]}
                      </span>
                    </td>

                    {/* Proje & Müşteri */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{prf.projectType} Projesi</div>
                      <div className="text-[11px] text-slate-500">{prf.customerName}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-xs">{prf.institution}</div>
                    </td>

                    {/* Kalemler */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        {prf.items.map((it, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>
                            <span className="font-medium text-slate-800">{it.testName}</span>
                            <span className="text-slate-400 font-mono">({it.quantity} {it.unitType})</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Tutar & İskonto */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-mono font-bold text-xs text-[#006e75] tabular-nums">
                        {prf.grandTotal.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} TL
                      </div>
                      {prf.totalDiscount > 0 && (
                        <div className="text-[10px] text-amber-800 font-medium font-mono">
                          İskonto: -{prf.totalDiscount.toLocaleString('tr-TR')} TL
                        </div>
                      )}
                      <div className="text-[10px] text-slate-400">KDV Dahil</div>
                    </td>

                    {/* Onay Bilgisi */}
                    <td className="py-3.5 px-4">
                      <div className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{prf.approvedBy || 'Laboratuvar Memuru'}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {prf.approvedAt || prf.createdAt}
                      </div>
                      {prf.officerNote && (
                        <div className="text-[10px] text-slate-600 italic mt-0.5 line-clamp-1">
                          "{prf.officerNote}"
                        </div>
                      )}
                    </td>

                    {/* Durum */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ONAYLANDI
                      </span>
                      <div className={`mt-1 text-[10px] font-semibold ${prf.sozlesmeKabul ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {prf.sozlesmeKabul ? 'Sözleşme kabul edildi' : 'Sözleşme kabulü bekleniyor'}
                      </div>
                    </td>

                    {/* Butonlar */}
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => onOpenDocument(prf)}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold transition-all inline-flex items-center gap-1 shadow-xs"
                        title="Resmi Antetli Proforma Faturasını Görüntüle ve Yazdır"
                      >
                        <Printer className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Resmi PDF</span>
                      </button>

                      <button
                        onClick={() => onOpenContract(prf)}
                        className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded text-xs font-semibold transition-all inline-flex items-center gap-1 shadow-xs"
                        title="P.02-FR-02 Teklif-Sözleşme Formunu görüntüle ve kabul et"
                      >
                        <FileSignature className="w-3.5 h-3.5" />
                        <span>Teklif-Sözleşme</span>
                      </button>

                      <button
                        onClick={() => onConvertApplication(prf)}
                        className="px-2.5 py-1.5 bg-[#00828a] hover:bg-[#007077] text-white rounded text-xs font-semibold transition-all inline-flex items-center gap-1 shadow-xs"
                        title="Bu onaylı proformayı doğrudan laboratuvar analiz başvurusuna aktar"
                      >
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>Analize Dönüştür</span>
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Proforma Kullanım Kılavuzu */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
        <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-[#00828a]" />
          BAP ve TÜBİTAK Proforma Süreci Hakkında:
        </h4>
        <p>
          1. Onaylanan proforma belgeleriniz resmi Uşak Üniversitesi UBATAM antetli, sayı ve barkod numaralıdır.
        </p>
        <p>
          2. BAP veya TÜBİTAK bütçe aktarımları için <strong>"Resmi PDF"</strong> butonundan çıktısını alıp ilgili birime sunabilirsiniz.
        </p>
        <p>
          3. Ödenek onaylandıktan sonra <strong>"Analize Dönüştür"</strong> butonuna tıklayarak doğrudan analiz kabul ve numune teslim sürecini başlatabilirsiniz.
        </p>
      </div>

    </div>
  );
};
