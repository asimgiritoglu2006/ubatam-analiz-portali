/**
 * ANALİZ FİYAT LİSTESİ — Tüm deneylerin birim fiyatları, cihazları ve standartları.
 */
import React, { useState } from 'react';
import { Banknote, Search, Sparkles, Filter, Download, ArrowRight } from 'lucide-react';
import { LabTest, CategoryKey, Category } from '../types';
import { getCategoryLabel } from '../utils/categories';

interface PriceListViewProps {
  tests: LabTest[];
  categories: Category[];
  onNavigateToNewTest: (category: CategoryKey) => void;
  onNavigateToProforma: () => void;
}

export const PriceListView: React.FC<PriceListViewProps> = ({
  tests,
  categories,
  onNavigateToNewTest,
  onNavigateToProforma
}) => {
  const [selectedCat, setSelectedCat] = useState<'ALL' | CategoryKey>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTests = tests.filter((t) => {
    if (selectedCat !== 'ALL' && t.category !== selectedCat) return false;
    if (searchTerm && !t.name.toLowerCase().includes(searchTerm.toLowerCase()) && !t.device.toLowerCase().includes(searchTerm.toLowerCase()) && !t.code.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Banknote className="w-5 h-5 text-[#00828a]" />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Analiz Fiyat Listesi
            </h1>
            <span className="text-xs bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded border border-slate-300">
              2026 Yılı Güncel Tarife
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Uşak Üniversitesi UBATAM Döner Sermaye İşletmesi onaylı resmi deney ve analiz birim fiyat tarifesi.
          </p>
        </div>

        <button
          onClick={onNavigateToProforma}
          className="px-4 py-2 bg-[#00828a] hover:bg-[#006e75] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>İskontolu Proforma Hesapla</span>
        </button>
      </div>

      {/* 11 Deney İskonto Bilgilendirme Kartı */}
      <div className="bg-gradient-to-r from-teal-900 to-[#005a60] text-white rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-300">11 Seçili Deneyde Toplu Numune İndirimi:</span>
            <p className="text-teal-100 mt-0.5 leading-relaxed">
              ⭐ Yıldızla işaretli 11 temel analizde <strong>5-9 numunede %10</strong>, <strong>10 ve üzeri numunede %20 iskonto</strong> uygulanmaktadır.
            </p>
          </div>
        </div>
      </div>

      {/* Filtre ve Arama Çubuğu */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Kategori Butonları */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: 'ALL', label: 'Tüm Deneyler' },
            ...categories.map((c) => ({ id: c.id, label: c.label })),
          ].map((c) => {
            const isActive = selectedCat === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id as any)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  isActive
                    ? 'bg-[#00828a] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Arama Kutusu */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cihaz veya analiz ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00828a]"
          />
        </div>

      </div>

      {/* Fiyat Tablosu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Kod</th>
                <th className="py-3 px-4">Deney / Analiz Adı</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Cihaz / Yöntem</th>
                <th className="py-3 px-4">Fiyat Birimi</th>
                <th className="py-3 px-4 text-center">İskonto Durumu</th>
                <th className="py-3 px-4 text-right">Birim Ücret (KDV Hariç)</th>
                <th className="py-3 px-4 text-right">KDV Dahil (%20)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTests.map((test) => {
                const vatPrice = test.price * 1.20;
                return (
                  <tr key={test.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Kod */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {test.code}
                    </td>

                    {/* Deney Adı */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{test.name}</div>
                      <div className="text-[10px] text-slate-400">{test.standard || 'Metot Belirtilmemiş'}</div>
                    </td>

                    {/* Kategori */}
                    <td className="py-3.5 px-4 capitalize text-slate-700">
                      {getCategoryLabel(categories, test.category)}
                    </td>

                    {/* Cihaz */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                      {test.device}
                    </td>

                    {/* Birim */}
                    <td className="py-3.5 px-4 text-slate-700 font-mono">
                      {test.unit}
                    </td>

                    {/* İskonto Durumu */}
                    <td className="py-3.5 px-4 text-center">
                      {test.discountEligible ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          <Sparkles className="w-2.5 h-2.5 text-amber-700" />
                          11 İskontolu Deney (%10 - %20)
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Standart</span>
                      )}
                    </td>

                    {/* Birim Ücret */}
                    <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-800">
                      {test.price.toLocaleString('tr-TR')} TL
                    </td>

                    {/* KDV Dahil */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#006e75]">
                      {vatPrice.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} TL
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
