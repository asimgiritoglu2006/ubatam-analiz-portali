/**
 * ANALİZLERİM — Başvuruların 4 aşamalı takibi: Başvuru → Kabul → Test → Tamamlandı.
 * Memur buradan aşama ilerletebilir; numune kabulü için önce Talep Formu açılır.
 */
import React, { useState } from 'react';
import { 
  Activity, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Calendar, 
  Download, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  FlaskConical,
  X
} from 'lucide-react';
import { AnalysisApplication, AnalysisStage, Category, Role } from '../types';
import { getCategoryLabel } from '../utils/categories';

interface MyAnalysesViewProps {
  applications: AnalysisApplication[];
  categories: Category[];
  currentRole: Role;
  onOpenReportModal: (app: AnalysisApplication) => void;
  onOpenDetailModal: (app: AnalysisApplication) => void;
  onAdvanceStage?: (appId: string, nextStage: AnalysisStage, note: string) => void;
  onNavigateToNewTest: () => void;
}

export const MyAnalysesView: React.FC<MyAnalysesViewProps> = ({
  applications,
  categories,
  currentRole,
  onOpenReportModal,
  onOpenDetailModal,
  onAdvanceStage,
  onNavigateToNewTest
}) => {
  const [selectedFilterStage, setSelectedFilterStage] = useState<'ALL' | AnalysisStage>('ALL');
  const [deviceFilter, setDeviceFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // 4 Aşamalı Takip Filtresi (Ekran Görüntüsü 5. Sayfa Birebir Aşamalar)
  const stages: { key: 'ALL' | AnalysisStage; label: string; count: number }[] = [
    { key: 'ALL', label: 'Tüm Analizler', count: applications.length },
    { key: 'BASVURU', label: '1. Başvuru', count: applications.filter(a => a.status === 'BASVURU').length },
    { key: 'KABUL_EDILDI', label: '2. Kabul Edildi', count: applications.filter(a => a.status === 'KABUL_EDILDI').length },
    { key: 'TEST_ASAMASINDA', label: '3. Test Aşamasında', count: applications.filter(a => a.status === 'TEST_ASAMASINDA').length },
    { key: 'TAMAMLANDI', label: '4. Tamamlandı', count: applications.filter(a => a.status === 'TAMAMLANDI').length },
  ];

  // Filtrelenmiş Liste
  const filteredApps = applications.filter((app) => {
    if (selectedFilterStage !== 'ALL' && app.status !== selectedFilterStage) return false;
    if (deviceFilter && !app.device.toLowerCase().includes(deviceFilter.toLowerCase()) && !app.testName.toLowerCase().includes(deviceFilter.toLowerCase())) return false;
    if (searchTerm && !app.applicationNo.toLowerCase().includes(searchTerm.toLowerCase()) && !app.testName.toLowerCase().includes(searchTerm.toLowerCase()) && !app.sampleCodes.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getStageStepNumber = (status: AnalysisStage) => {
    switch (status) {
      case 'BASVURU': return 1;
      case 'KABUL_EDILDI': return 2;
      case 'TEST_ASAMASINDA': return 3;
      case 'TAMAMLANDI': return 4;
      default: return 1;
    }
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Analizlerim
            </h1>
            <span className="text-xs bg-cyan-100 text-[#006e75] font-bold px-2 py-0.5 rounded border border-cyan-300 font-mono">
              4 Aşamalı Süreç Takibi
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Numunelerinizin laboratuvara kabulünden sonuç raporunun onaylanmasına kadar tüm aşamaları anlık takip edin.
          </p>
        </div>

        <button
          onClick={onNavigateToNewTest}
          className="px-3.5 py-2 bg-[#00828a] hover:bg-[#006e75] text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
        >
          + Yeni Analiz Başvurusu
        </button>
      </div>

      {/* 4 AŞAMALI DURUM SEKMELERİ (Ekran Görüntüsü 5. Sayfa Üst Kısım Birebir) */}
      <div className="bg-white rounded-xl p-2 border border-slate-200 shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {stages.map((st) => {
            const isActive = selectedFilterStage === st.key;
            return (
              <button
                key={st.key}
                onClick={() => setSelectedFilterStage(st.key)}
                className={`flex items-center justify-between p-3 rounded-lg text-xs font-semibold transition-all border ${
                  isActive
                    ? 'bg-[#00828a] text-white border-[#006e75] shadow-md ring-2 ring-teal-300/40'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span>{st.label}</span>
                <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {st.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtreleme Çubuğu (Ekran Görüntüsü 5. Sayfadaki Cihaz, Tarih ve Arama Filtresi) */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          
          {/* Arama */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Analiz No, Numune Kodu ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00828a]"
            />
          </div>

          {/* Cihaz Filtresi */}
          <div>
            <input
              type="text"
              placeholder="Cihaza göre filtrele (örn: Q-TOF, SEM, HPLC)..."
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00828a]"
            />
          </div>

          {/* Temizle Butonu */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSearchTerm('');
                setDeviceFilter('');
                setSelectedFilterStage('ALL');
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-xs transition-colors"
            >
              Filtreleri Temizle
            </button>
            <span className="text-[11px] text-slate-500">
              {filteredApps.length} analiz listeleniyor
            </span>
          </div>

        </div>
      </div>

      {/* Analiz Listesi Tablosu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Analiz No</th>
                <th className="py-3 px-4">Cihaz / Deney</th>
                <th className="py-3 px-4">Numune Bilgisi</th>
                <th className="py-3 px-4">Başvuru Tarihi</th>
                <th className="py-3 px-4 min-w-[240px]">4 Aşamalı Süreç Durumu</th>
                <th className="py-3 px-4 text-right">Tutar</th>
                <th className="py-3 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApps.map((app) => {
                const currentStep = getStageStepNumber(app.status);
                const isCompleted = app.status === 'TAMAMLANDI';

                return (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Analiz No */}
                    <td className="py-4 px-4 font-mono font-bold text-xs text-slate-900">
                      {app.applicationNo}
                      <span className="block text-[10px] text-slate-500 font-normal">
                        {app.projectType} {app.projectCode ? `(${app.projectCode})` : ''}
                      </span>
                    </td>

                    {/* Cihaz / Deney */}
                    <td className="py-4 px-4">
                      <div className="font-semibold text-slate-900 text-xs">{app.testName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{app.device}</div>
                      <div className="text-[10px] text-teal-800 capitalize mt-0.5">
                        Kategori: {getCategoryLabel(categories, app.category)}
                      </div>
                    </td>

                    {/* Numune */}
                    <td className="py-4 px-4">
                      <div className="font-mono font-bold text-slate-800">{app.sampleCount} Adet</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-xs">{app.sampleCodes}</div>
                      <div className="text-[10px] text-slate-400">{app.sampleState}</div>
                    </td>

                    {/* Tarih */}
                    <td className="py-4 px-4 text-slate-600 font-mono text-[11px]">
                      {app.createdAt.split(' ')[0]}
                    </td>

                    {/* 4 Aşamalı Stepper (Görsel İlerleme Çubuğu) */}
                    <td className="py-4 px-4">
                      <div className="space-y-1.5">
                        
                        {/* Aşama Etiketi */}
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800">
                            {app.status === 'BASVURU' && '1. Başvuru Alındı'}
                            {app.status === 'KABUL_EDILDI' && '2. Numune Kabul Edildi'}
                            {app.status === 'TEST_ASAMASINDA' && '3. Test / Ölçüm Aşamasında'}
                            {app.status === 'TAMAMLANDI' && '4. Analiz Tamamlandı'}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">
                            Adım {currentStep}/4
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              isCompleted 
                                ? 'bg-emerald-500 w-full' 
                                : currentStep === 3 
                                ? 'bg-cyan-500 w-3/4 animate-pulse' 
                                : currentStep === 2 
                                ? 'bg-blue-500 w-2/4' 
                                : 'bg-amber-500 w-1/4'
                            }`}
                          />
                        </div>

                        {/* Adım İsimleri */}
                        <div className="grid grid-cols-4 text-[9px] text-slate-400 text-center font-medium">
                          <span className={currentStep >= 1 ? 'text-slate-700 font-bold' : ''}>Başvuru</span>
                          <span className={currentStep >= 2 ? 'text-slate-700 font-bold' : ''}>Kabul</span>
                          <span className={currentStep >= 3 ? 'text-slate-700 font-bold' : ''}>Test</span>
                          <span className={currentStep >= 4 ? 'text-emerald-700 font-bold' : ''}>Rapor</span>
                        </div>

                      </div>
                    </td>

                    {/* Tutar */}
                    <td className="py-4 px-4 text-right font-mono font-bold text-xs text-[#006e75] tabular-nums">
                      {app.totalPrice.toLocaleString('tr-TR')} TL
                    </td>

                    {/* İşlemler */}
                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => onOpenDetailModal(app)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold transition-colors"
                      >
                        Süreç Detayı
                      </button>

                      {isCompleted ? (
                        <button
                          onClick={() => onOpenReportModal(app)}
                          className="px-2.5 py-1.5 bg-[#00828a] hover:bg-[#007077] text-white rounded text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Rapor İndir</span>
                        </button>
                      ) : (
                        currentRole === 'officer' && onAdvanceStage && (
                          <button
                            onClick={() => {
                              const nextMap: Record<AnalysisStage, AnalysisStage> = {
                                'BASVURU': 'KABUL_EDILDI',
                                'KABUL_EDILDI': 'TEST_ASAMASINDA',
                                'TEST_ASAMASINDA': 'TAMAMLANDI',
                                'TAMAMLANDI': 'TAMAMLANDI'
                              };
                              const next = nextMap[app.status];
                              onAdvanceStage(app.id, next, `${next} aşamasına geçirildi.`);
                            }}
                            className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded text-xs font-bold shadow-xs inline-flex items-center gap-1"
                            title="Laboratuvar Memuru: Sonraki aşamaya ilerlet"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>İlerlet</span>
                          </button>
                        )
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredApps.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            <Activity className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold">Bu filtreye uygun analiz bulunamadı.</p>
          </div>
        )}

      </div>

    </div>
  );
};
