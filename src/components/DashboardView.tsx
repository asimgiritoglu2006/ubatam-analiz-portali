/**
 * ANA SAYFA — Özet kartlar (tamamlanan, devam eden, onay bekleyen) ve son analizler tablosu.
 */
import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  ArrowUpRight, 
  FlaskConical, 
  FileSpreadsheet, 
  Activity, 
  AlertCircle,
  FileCheck2,
  Calendar,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  CreditCard,
  Building2
} from 'lucide-react';
import { AnalysisApplication, Category, ProformaRequest } from '../types';
import { getCategoryLabel } from '../utils/categories';

interface DashboardViewProps {
  applications: AnalysisApplication[];
  proformas: ProformaRequest[];
  categories: Category[];
  onNavigate: (view: string, subCategory?: any) => void;
  onOpenAnalysisDetail: (app: AnalysisApplication) => void;
  onOpenReportModal: (app: AnalysisApplication) => void;
  onOpenProformaModal: (prf: ProformaRequest) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  applications,
  proformas,
  categories,
  onNavigate,
  onOpenAnalysisDetail,
  onOpenReportModal,
  onOpenProformaModal
}) => {
  const completedCount = applications.filter(a => a.status === 'TAMAMLANDI').length;
  const inProgressCount = applications.filter(a => a.status === 'TEST_ASAMASINDA' || a.status === 'KABUL_EDILDI').length;
  const applicationStageCount = applications.filter(a => a.status === 'BASVURU').length;
  const approvedProformas = proformas.filter(p => p.status === 'ONAYLANDI');

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Karşılama ve Bilgilendirme Başlığı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Hoş Geldiniz
            </h1>
            <span className="text-xs bg-teal-50 text-teal-800 font-semibold px-2 py-0.5 rounded border border-teal-200">
              Uşak Üniversitesi UBATAM Portalı
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            UBATAM laboratuvar test başvurularınızı, çoklu proforma taleplerinizi ve analiz sonuç raporlarınızı bu panelden yönetebilirsiniz.
          </p>
        </div>

        {/* Hızlı Aksiyon Butonları */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('new_test', 'tekstil')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#00828a] hover:bg-[#006e75] text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Yeni Analiz Başvurusu</span>
          </button>
          <button
            onClick={() => onNavigate('proforma_request')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-300" />
            <span>Proforma Talebi</span>
          </button>
        </div>
      </div>

      {/* İstatistik Sayaç Kartları (Ekran Görüntüsü 1. Sayfa) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Tamamlanan Analizler */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Tamamlanan Analizler</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {completedCount}
            </span>
            <span className="text-xs text-emerald-600 font-medium">Raporlar hazır</span>
          </div>
        </div>

        {/* 2. Devam Eden / Testte */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Devam Eden / Testte</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {inProgressCount}
            </span>
            <span className="text-xs text-cyan-600 font-medium">Laboratuvarda</span>
          </div>
        </div>

        {/* 3. Başvuru Sürecinde */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Başvuru Sürecinde</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {applicationStageCount}
            </span>
            <span className="text-xs text-amber-600 font-medium">Ön onay / Numune beklemede</span>
          </div>
        </div>

        {/* 4. Onaylanmış Proformalar */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Onaylı Proforma</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {approvedProformas.length}
            </span>
            <span className="text-xs text-teal-700 font-medium">BAP / TÜBİTAK hazır</span>
          </div>
        </div>

      </div>

      {/* Son İşlemler ve Analiz Listesi (Ekran Görüntüsü 1. Sayfa Tablosu) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Son Analizler ve İşlem Durumu
            </h2>
            <p className="text-xs text-slate-500">
              UBATAM üzerinden yürütülen laboratuvar analizlerinizin anlık aşamaları
            </p>
          </div>
          <button
            onClick={() => onNavigate('analyses')}
            className="text-xs font-semibold text-[#00828a] hover:text-[#006e75] flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Tüm Analizleri Görüntüle</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Analiz No</th>
                <th className="py-3 px-4">Cihaz / Deney Adı</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Numune</th>
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4">İşlem Durumu</th>
                <th className="py-3 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.slice(0, 5).map((app) => {
                const isCompleted = app.status === 'TAMAMLANDI';
                const isInTesting = app.status === 'TEST_ASAMASINDA';
                const isAccepted = app.status === 'KABUL_EDILDI';

                return (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Analiz No */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-xs text-slate-800">
                      {app.applicationNo}
                    </td>

                    {/* Cihaz / Deney */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900 text-xs">
                        {app.testName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {app.device}
                      </div>
                    </td>

                    {/* Kategori */}
                    <td className="py-3.5 px-4">
                      <span className="text-xs text-slate-600 capitalize">
                        {getCategoryLabel(categories, app.category)}
                      </span>
                    </td>

                    {/* Numune Adedi */}
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-700">
                      {app.sampleCount} Adet
                    </td>

                    {/* Tarih */}
                    <td className="py-3.5 px-4 text-xs text-slate-500 font-mono">
                      {app.createdAt.split(' ')[0]}
                    </td>

                    {/* Durum Rozeti */}
                    <td className="py-3.5 px-4">
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Tamamlandı
                        </span>
                      )}
                      {isInTesting && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
                          <Activity className="w-3 h-3 text-cyan-600 animate-pulse" />
                          Test Aşamasında
                        </span>
                      )}
                      {isAccepted && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          <CheckCircle2 className="w-3 h-3 text-blue-600" />
                          Kabul Edildi
                        </span>
                      )}
                      {app.status === 'BASVURU' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          Başvuru Aşaması
                        </span>
                      )}
                    </td>

                    {/* Butonlar */}
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => onOpenAnalysisDetail(app)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors"
                      >
                        İşlem Detayları
                      </button>
                      
                      {isCompleted && (
                        <button
                          onClick={() => onOpenReportModal(app)}
                          className="px-2.5 py-1 bg-[#00828a] hover:bg-[#007077] text-white text-xs font-semibold rounded shadow-xs transition-colors"
                        >
                          Rapor İndir (PDF)
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}

              {applications.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <FlaskConical className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700">Henüz Kayıtlı Analiz Başvurusu Bulunmamaktadır</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">"Yeni Analiz Başvurusu" butonuna tıklayarak ilk deney başvurunuzu oluşturabilirsiniz.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alt Bilgi Kartları: 11 İskontolu Deney & Laboratuvar Duyurusu */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* İskonto Duyurusu */}
        <div className="md:col-span-2 bg-gradient-to-r from-teal-900 to-[#005a60] text-white rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-amber-400 text-slate-900">
                Özel İskonto Politikası
              </span>
              <span className="text-xs text-teal-200">
                11 Seçili Cihaz ve Analizde Geçerli
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-2">
              Toplu Numunelerde %20'ye Varan İskonto Fırsatı
            </h3>
            <p className="text-xs text-teal-100/90 leading-relaxed max-w-xl">
              Accurate-Mass Q-TOF LC/MS, GC-MS, SEM, TEM, ICP-MS, HPLC, FT-IR, XRD, AFM, Tekstil Mukavemet ve Su KOİ/BOİ deneylerinde 5-9 numune için <strong>%10</strong>, 10 ve üzeri numunede ise <strong>%20 iskonto</strong> otomatik uygulanır.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-teal-700/60 flex items-center justify-between">
            <span className="text-xs text-teal-200">
              Proforma talebinizi oluşturun, memur onayıyla resmi faturanızı alın.
            </span>
            <button
              onClick={() => onNavigate('proforma_request')}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              Proforma Oluştur
            </button>
          </div>
        </div>

        {/* Banka ve Ödeme Hatırlatması */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#00828a] font-semibold text-xs mb-2">
              <Building2 className="w-4 h-4" />
              <span>Döner Sermaye Ödemeleri</span>
            </div>
            <h4 className="font-bold text-slate-900 text-sm mb-1">
              T.C. Ziraat Bankası
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Analiz ödemelerinizi yaparken açıklama kısmına UBATAM Proforma veya Analiz numaranızı yazınız.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-800">
              TR64 0001 0002 ...
            </span>
            <button
              onClick={() => onNavigate('bank_accounts')}
              className="text-xs font-semibold text-[#00828a] hover:underline"
            >
              Hesap Detayları
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
