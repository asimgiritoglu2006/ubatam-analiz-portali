/**
 * ANALİZ DETAY PENCERESİ — Bir başvurunun süreç adımları ve numune bilgileri; Talep Formu ve rapora geçiş butonları.
 */
import React from 'react';
import { X, CheckCircle2, Clock, Activity, FileText, Download, ShieldAlert, ArrowRight } from 'lucide-react';
import { AnalysisApplication } from '../types';

interface AnalysisDetailModalProps {
  application: AnalysisApplication | null;
  onClose: () => void;
  onOpenReport: (app: AnalysisApplication) => void;
  onOpenTalepFormu: (app: AnalysisApplication) => void;
}

export const AnalysisDetailModal: React.FC<AnalysisDetailModalProps> = ({
  application,
  onClose,
  onOpenReport,
  onOpenTalepFormu
}) => {
  if (!application) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-[#00828a] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm bg-white/20 px-2 py-0.5 rounded text-cyan-200">
                {application.applicationNo}
              </span>
              <h2 className="font-bold text-base">Analiz Süreç ve Numune Detayları</h2>
            </div>
            <p className="text-xs text-teal-100 mt-0.5">
              {application.testName} · {application.device}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* İçerik */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs text-slate-800">
          
          {/* 4 Aşamalı Süreç Zaman Çizelgesi (Timeline) */}
          <div>
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 text-[#006e75]">
              4 Aşamalı Laboratuvar Süreç Takvimi
            </h3>
            
            <div className="space-y-3 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              
              {/* 1. Aşama: Başvuru */}
              <div className="flex items-start gap-3 relative">
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs z-10">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">1. Başvuru Alındı</span>
                    <span className="text-[10px] text-slate-500 font-mono">{application.createdAt}</span>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    Online başvuru formu ve numune parametreleri başarıyla kaydedildi.
                  </p>
                </div>
              </div>

              {/* 2. Aşama: Kabul Edildi */}
              <div className="flex items-start gap-3 relative">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  application.status !== 'BASVURU'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">2. Numune Kabul Edildi</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {application.status !== 'BASVURU' ? 'Teslim Alındı' : 'Bekleniyor'}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    {application.status !== 'BASVURU'
                      ? 'Numuneler soğuk zincir ve laboratuvar standartlarına uygun şekilde teslim alındı, barkodlandı.'
                      : 'Numunelerin UBATAM Numune Kabul Birimi’ne teslim edilmesi bekleniyor.'}
                  </p>
                </div>
              </div>

              {/* 3. Aşama: Test Aşamasında */}
              <div className="flex items-start gap-3 relative">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  application.status === 'TEST_ASAMASINDA' || application.status === 'TAMAMLANDI'
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  <Activity className="w-4 h-4" />
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">3. Test ve Ölçüm Aşamasında</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {application.status === 'TEST_ASAMASINDA' ? 'Ölçüm Yapılıyor' : application.status === 'TAMAMLANDI' ? 'Ölçüm Bitti' : 'Sırada'}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    {application.status === 'TEST_ASAMASINDA'
                      ? 'Numuneler cihaz haznesine yüklendi, spektrometrik tarama ve kromatografik ayrışım devam ediyor.'
                      : application.status === 'TAMAMLANDI'
                      ? 'Tüm ölçüm sekansları başarıyla tamamlandı.'
                      : 'Cihaz randevu sırası bekleniyor.'}
                  </p>
                </div>
              </div>

              {/* 4. Aşama: Tamamlandı */}
              <div className="flex items-start gap-3 relative">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  application.status === 'TAMAMLANDI'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">4. Analiz Tamamlandı ve Raporlandı</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {application.status === 'TAMAMLANDI' ? 'Rapor Hazır' : 'Hazırlanacak'}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    {application.status === 'TAMAMLANDI'
                      ? 'Analiz sonuç raporu laboratuvar sorumlusu tarafından e-imzalanarak sisteme yüklendi.'
                      : 'Testler tamamlandığında sonuç raporu buradan indirilebilir olacaktır.'}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Numune ve Güvenlik Parametreleri Özeti */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-900">Numune Özellikleri:</h4>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div><strong>Numune Kodları:</strong> {application.sampleCodes}</div>
              <div><strong>Numune Adedi:</strong> {application.sampleCount} Adet</div>
              <div><strong>Fiziksel Durum:</strong> {application.sampleState}</div>
              <div><strong>Saklama Şartı:</strong> {application.storageCondition}</div>
              <div><strong>Çözücüler:</strong> {application.solvents || 'Standart'}</div>
              <div><strong>Numune İadesi:</strong> {application.returnSamples ? 'İade Edilecek' : 'İmha Edilecek'}</div>
            </div>

            {application.hazardInfo && application.hazardInfo.length > 0 && (
              <div className="pt-2 border-t border-slate-200 flex items-center gap-1.5 text-[11px] text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Tehlike Sınıfları: {application.hazardInfo.join(', ')}</span>
              </div>
            )}
          </div>

          {/* Butonlar */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
            >
              Kapat
            </button>

            <button
              onClick={() => { onClose(); onOpenTalepFormu(application); }}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold rounded-lg text-xs flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>Analiz Talep Formu (P.02-FR.01)</span>
            </button>

            {application.status === 'TAMAMLANDI' && (
              <button
                onClick={() => {
                  onClose();
                  onOpenReport(application);
                }}
                className="px-4 py-2 bg-[#00828a] hover:bg-[#007077] text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Sonuç Raporunu Aç / İndir (PDF)</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
