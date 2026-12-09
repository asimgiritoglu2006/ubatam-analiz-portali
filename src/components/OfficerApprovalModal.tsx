/**
 * MEMUR ONAY PANELİ — Bekleyen proformaları onaylama/reddetme ve analiz aşamalarını ilerletme.
 * Numune kabulü Talep Formu (P.02-FR.01) üzerinden yapılır.
 */
import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Sparkles, 
  ArrowRight,
  AlertCircle,
  X
} from 'lucide-react';
import { ProformaRequest, AnalysisApplication, AnalysisStage } from '../types';

interface OfficerApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingProformas: ProformaRequest[];
  onApproveProforma: (id: string, note: string) => void;
  onRejectProforma: (id: string, note: string) => void;
  applications: AnalysisApplication[];
  onAdvanceApplicationStage: (appId: string, nextStage: AnalysisStage, note: string) => void;
  onOpenTalepFormu: (app: AnalysisApplication) => void;
}

export const OfficerApprovalModal: React.FC<OfficerApprovalModalProps> = ({
  isOpen,
  onClose,
  pendingProformas,
  onApproveProforma,
  onRejectProforma,
  applications,
  onAdvanceApplicationStage,
  onOpenTalepFormu
}) => {
  const [activeTab, setActiveTab] = useState<'proformas' | 'analyses'>('proformas');
  const [officerNote, setOfficerNote] = useState('Proje bütçe kalemi ve analiz uygunluğu onaylanmıştır.');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-amber-500 px-6 py-4 text-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-slate-900" />
            <div>
              <h2 className="text-base font-bold">Laboratuvar Memuru Onay ve Süreç Havuzu</h2>
              <p className="text-xs text-amber-950 font-medium">
                UBATAM Yetkili Memur Paneli · Laboratuvar Yönetimi
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/10 text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tablar */}
        <div className="bg-slate-100 px-6 pt-3 flex gap-4 border-b border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('proformas')}
            className={`pb-2.5 border-b-2 flex items-center gap-1.5 ${
              activeTab === 'proformas'
                ? 'border-[#00828a] text-[#006e75]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Onay Bekleyen Proformalar</span>
            <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white font-mono text-[10px]">
              {pendingProformas.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('analyses')}
            className={`pb-2.5 border-b-2 flex items-center gap-1.5 ${
              activeTab === 'analyses'
                ? 'border-[#00828a] text-[#006e75]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Analiz Aşamalarını Yönet (4 Aşama)</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-300 text-slate-800 font-mono text-[10px]">
              {applications.length}
            </span>
          </button>
        </div>

        {/* İçerik */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          
          {activeTab === 'proformas' ? (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs">
                <strong>İş Akışı Bilgisi:</strong> Müşterinin oluşturduğu proforma talepleri önce bu ekrana onaya gelir. Memur onayladığında müşteriye onaylı resmi fatura olarak geri gider.
              </div>

              {pendingProformas.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-sm text-slate-800">Bekleyen Proforma Talebi Yok</p>
                  <p className="text-xs mt-1">Tüm talepler incelendi ve onaylandı.</p>
                </div>
              ) : (
                pendingProformas.map((prf) => (
                  <div key={prf.id} className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                      <div>
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {prf.proformaNo}
                        </span>
                        <span className="text-slate-500 ml-2">({prf.createdAt})</span>
                        <div className="text-slate-700 font-semibold mt-0.5">
                          {prf.customerName} · {prf.institution} ({prf.projectType})
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-slate-500">Toplam Teklif:</span>
                        <div className="font-mono font-bold text-base text-[#006e75]">
                          {prf.grandTotal.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} TL
                        </div>
                      </div>
                    </div>

                    {/* Kalemler */}
                    <div className="space-y-1.5">
                      <span className="font-semibold text-slate-700">Talep Edilen Deneyler ve İskontolar:</span>
                      {prf.items.map((item, idx) => (
                        <div key={idx} className="p-2 bg-white rounded border border-slate-200 flex items-center justify-between text-[11px]">
                          <div>
                            <span className="font-bold text-slate-800">{item.testName}</span>
                            <span className="text-slate-500 ml-2 font-mono">({item.quantity} {item.unitType})</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {item.discountRate > 0 && (
                              <span className="text-amber-800 font-bold bg-amber-100 px-1.5 py-0.5 rounded">
                                %{Math.round(item.discountRate * 100)} İskonto
                              </span>
                            )}
                            <span className="font-mono font-bold text-slate-800">
                              {item.netPrice.toLocaleString('tr-TR')} TL
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Memur Notu ve Onay Butonları */}
                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={officerNote}
                          onChange={(e) => setOfficerNote(e.target.value)}
                          placeholder="Memur Onay Notu (Örn: Bütçe uygunluğu doğrulandı)"
                          className="w-full p-2 bg-white border border-slate-300 rounded text-xs"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => onRejectProforma(prf.id, 'Proje kodu eksik veya geçersiz.')}
                          className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded font-bold text-xs transition-colors flex items-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reddet</span>
                        </button>

                        <button
                          onClick={() => onApproveProforma(prf.id, officerNote)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Onayla ve Müşteriye Gönder</span>
                        </button>
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-teal-900 text-xs">
                <strong>Analiz Akış Simülatörü:</strong> Laboratuvara ulaşan numunelerin aşamalarını adım adım ilerletebilirsiniz: <strong>Başvuru → Kabul Edildi → Test Aşamasında → Tamamlandı</strong>.
              </div>

              {applications.map((app) => (
                <div key={app.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-mono font-bold text-slate-900">
                      <span>{app.applicationNo}</span>
                      <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                        {app.status}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-800 mt-0.5">{app.testName}</div>
                    <div className="text-[11px] text-slate-500">{app.customerName} · {app.sampleCount} Numune</div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onOpenTalepFormu(app)}
                      className="px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-semibold rounded text-xs transition-colors"
                    >
                      Talep Formu
                    </button>
                    {app.status === 'BASVURU' && (
                      app.numuneKabul?.durum === 'RED' ? (
                        <span className="px-2.5 py-1 bg-red-100 text-red-800 font-bold rounded text-[11px]">Numune Red</span>
                      ) : (
                        <button
                          onClick={() => onOpenTalepFormu(app)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-xs transition-colors"
                        >
                          Numune Kabul / Red →
                        </button>
                      )
                    )}
                    {app.status === 'KABUL_EDILDI' && (
                      <button
                        onClick={() => onAdvanceApplicationStage(app.id, 'TEST_ASAMASINDA', 'Numune cihaza bağlandı, ölçümler başlatıldı.')}
                        className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded text-xs transition-colors"
                      >
                        Teste Başla →
                      </button>
                    )}
                    {app.status === 'TEST_ASAMASINDA' && (
                      <button
                        onClick={() => onAdvanceApplicationStage(app.id, 'TAMAMLANDI', 'Analiz sonuçlandı ve akredite rapor onaylandı.')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-xs transition-colors"
                      >
                        Raporu Onayla ve Tamamla ✓
                      </button>
                    )}
                    {app.status === 'TAMAMLANDI' && (
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded text-[11px]">
                        Süreç Tamamlandı
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
