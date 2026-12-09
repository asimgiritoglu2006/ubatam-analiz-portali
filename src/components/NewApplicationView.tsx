/**
 * YENİ ANALİZ BAŞVURUSU — Kategoriye göre deney listesi ve başvuru formu.
 * Form, UBATAM'ın resmî P.02-FR.01 ANALİZ TALEP FORMU alanlarını içerir:
 * müşteri bilgileri, fatura bilgileri (T.C. / vergi no), numune bilgileri, parametre-metot-kapsam tablosu ve rapor talepleri.
 */
import React, { useState } from 'react';
import { 
  Scissors, 
  Atom, 
  Droplets, 
  Layers, 
  Search, 
  Clock, 
  ShieldAlert, 
  CheckCircle, 
  FileCheck, 
  ArrowRight,
  Info,
  Sparkles,
  AlertTriangle,
  X
} from 'lucide-react';
import { Category, CategoryKey, LabTest, AnalysisApplication, Kapsam, TalepFormu } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { getCategoryLabel } from '../utils/categories';

interface NewApplicationViewProps {
  tests: LabTest[];
  categoryList: Category[];
  activeCategory: CategoryKey;
  onSelectCategory: (cat: CategoryKey) => void;
  onSubmitApplication: (app: Omit<AnalysisApplication, 'id' | 'applicationNo' | 'createdAt' | 'status' | 'currentStageHistory'>) => Promise<boolean>;
  onNavigateToProforma: () => void;
}

export const NewApplicationView: React.FC<NewApplicationViewProps> = ({
  tests,
  categoryList,
  activeCategory,
  onSelectCategory,
  onSubmitApplication,
  onNavigateToProforma
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form Fields (Full Boş Başlangıç)
  const [submitting, setSubmitting] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [projectType, setProjectType] = useState<'BAP' | 'TÜBİTAK' | 'SANAYİ' | 'BİREYSEL' | 'ÜNİVERSİTE_DIŞI'>('BAP');
  const [projectCode, setProjectCode] = useState('');
  const [sampleCount, setSampleCount] = useState<number>(1);
  const [sampleCodes, setSampleCodes] = useState('');
  const [sampleState, setSampleState] = useState('Sıvı / Çözelti');
  const [storageCondition, setStorageCondition] = useState('+4°C Soğukta Saklama');
  const [selectedHazards, setSelectedHazards] = useState<string[]>(['Zararsız']);
  const [solvents, setSolvents] = useState('');
  const [returnSamples, setReturnSamples] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // P.02-FR.01 Analiz Talep Formu alanları
  const [musteriAd, setMusteriAd] = useState('');
  const [musteriAdres, setMusteriAdres] = useState('');
  const [musteriTel, setMusteriTel] = useState('');
  const [yetkili, setYetkili] = useState('');
  const [faturaTur, setFaturaTur] = useState<'BIREYSEL' | 'KURUMSAL'>('BIREYSEL');
  const [faturaKisi, setFaturaKisi] = useState('');
  const [tcKimlik, setTcKimlik] = useState('');
  const [vergiDairesi, setVergiDairesi] = useState('');
  const [vergiNo, setVergiNo] = useState('');
  const [faturaAdres, setFaturaAdres] = useState('');
  const [numuneCinsi, setNumuneCinsi] = useState('');
  const [alindigiYer, setAlindigiYer] = useState('');
  const [ambalaj, setAmbalaj] = useState('Plastik şişe / kap');
  const [miktar, setMiktar] = useState('');
  const [teslimSekli, setTeslimSekli] = useState('Elden teslim');
  const [parametreler, setParametreler] = useState<{ parametre: string; metot: string; kapsam: Kapsam }[]>([]);
  const [olcumBelirsizligi, setOlcumBelirsizligi] = useState(false);
  const [uygunlukBeyani, setUygunlukBeyani] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sadece aktif kategoriye ait testleri filtrele (PDF Sayfa 2 Kuralı!)
  // Sadece seçili kategorinin deneyleri + arama kutusuna yazılan metne uyanlar listelenir
  const filteredTests = tests
    .filter(t => t.category === activeCategory)
    .filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.device.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Varsayılan 4 kategori + sonradan eklenenler
  const categories = categoryList.map((c) => ({
    id: c.id,
    label: c.label,
    desc: c.desc || `Sadece ${c.label} deneyleri`,
    icon: <CategoryIcon id={c.id} className="w-4 h-4" />
  }));

  const handleOpenForm = (test: LabTest) => {
    setSelectedTest(test);
    setIsFormOpen(true);
    setErrorMsg('');
    setTermsAccepted(false);
    setParametreler([{ parametre: test.name, metot: test.standard || 'Kurum İçi Metot', kapsam: 'AKREDITE' }]);
  };

  // Form gönderimi: önce zorunlu alanlar ve T.C./vergi no biçimi kontrol edilir, sonra talep formu nesnesi oluşturulup kaydedilir
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest || submitting) return;
    if (!termsAccepted) {
      setErrorMsg('Lütfen laboratuvar güvenlik şartlarını ve analiz taahhütnamesini onaylayınız.');
      return;
    }
    if (sampleCount <= 0) {
      setErrorMsg('Numune adedi en az 1 olmalıdır.');
      return;
    }
    if (!musteriAd.trim() || !musteriAdres.trim() || !musteriTel.trim()) {
      setErrorMsg('Analiz Talep Formu: müşteri adı, adresi ve telefonu zorunludur.');
      return;
    }
    if (faturaTur === 'BIREYSEL' && !/^\d{11}$/.test(tcKimlik)) {
      setErrorMsg('Bireysel fatura için 11 haneli T.C. Kimlik No giriniz.');
      return;
    }
    if (faturaTur === 'KURUMSAL' && (!vergiDairesi.trim() || !/^\d{10}$/.test(vergiNo))) {
      setErrorMsg('Kurumsal fatura için vergi dairesi ve 10 haneli vergi numarası giriniz.');
      return;
    }
    if (!numuneCinsi.trim() || !miktar.trim()) {
      setErrorMsg('Numune bilgileri: numune cinsi ve miktarı zorunludur.');
      return;
    }
    const temizParametreler = parametreler.filter(p => p.parametre.trim());
    if (temizParametreler.length === 0) {
      setErrorMsg('En az bir analiz parametresi giriniz.');
      return;
    }
    const talepFormu: TalepFormu = {
      musteri: { ad: musteriAd.trim(), adres: musteriAdres.trim(), telefon: musteriTel.trim(), yetkili: yetkili.trim() },
      fatura: {
        tur: faturaTur,
        kisiAdi: (faturaKisi || musteriAd).trim(),
        tcKimlik: faturaTur === 'BIREYSEL' ? tcKimlik : '',
        vergiDairesi: faturaTur === 'KURUMSAL' ? vergiDairesi.trim() : '',
        vergiNo: faturaTur === 'KURUMSAL' ? vergiNo : '',
        adres: (faturaAdres || musteriAdres).trim()
      },
      numune: { cinsi: numuneCinsi.trim(), alindigiYer: alindigiYer.trim(), ambalaj, miktar: miktar.trim(), teslimSekli },
      parametreler: temizParametreler.map(p => ({ ...p, parametre: p.parametre.trim(), metot: p.metot.trim() })),
      aciklama: customNotes.trim(),
      olcumBelirsizligi,
      uygunlukBeyani
    };

    const calculatedTotal = sampleCount * selectedTest.price;

    setSubmitting(true);
    const saved = await onSubmitApplication({
      category: selectedTest.category,
      testId: selectedTest.id,
      testName: selectedTest.name,
      device: selectedTest.device,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      projectType,
      projectCode: projectCode.trim() || undefined,
      sampleCount,
      sampleCodes,
      sampleState,
      storageCondition,
      hazardInfo: selectedHazards,
      solvents,
      returnSamples,
      customNotes,
      totalPrice: calculatedTotal,
      talepFormu
    });

    setSubmitting(false);
    if (!saved) { setErrorMsg('Başvuru kaydedilemedi. Bağlantınızı ve oturumunuzu kontrol edip tekrar deneyiniz.'); return; }
    setIsFormOpen(false);
  };

  // Tehlike sınıfı seçimi: "Zararsız" seçilirse diğerleri kaldırılır
  const toggleHazard = (hazard: string) => {
    if (hazard === 'Zararsız') {
      setSelectedHazards(['Zararsız']);
      return;
    }
    const filtered = selectedHazards.filter(h => h !== 'Zararsız');
    if (filtered.includes(hazard)) {
      const remaining = filtered.filter(h => h !== hazard);
      setSelectedHazards(remaining.length === 0 ? ['Zararsız'] : remaining);
    } else {
      setSelectedHazards([...filtered, hazard]);
    }
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Yeni Test / Analiz Başvurusu
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            İlgili laboratuvar sekmesini seçerek sadece o alana ait deneyleri listeleyebilir ve doğrudan başvuru oluşturabilirsiniz.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNavigateToProforma}
            className="text-xs font-semibold px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <span>Çoklu Proforma & İskonto Al</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Alt Sekmeler (PDF Sayfa 2 Kuralı: Tekstil, Kimyasal, Su/atıksu, Deri) */}
      <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex flex-col items-start p-3 sm:p-3.5 rounded-lg text-left transition-all border ${
                  isActive
                    ? 'bg-[#00828a] text-white border-[#006e75] shadow-md ring-2 ring-teal-300/40'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                  <div className={`p-1.5 rounded-md ${isActive ? 'bg-white/20 text-cyan-200' : 'bg-white text-slate-700'}`}>
                    {cat.icon}
                  </div>
                  <span>{cat.label}</span>
                </div>
                <p className={`text-[11px] mt-1 line-clamp-1 ${isActive ? 'text-teal-100' : 'text-slate-500'}`}>
                  {cat.label} Deneyleri
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Arama ve Filtre Durumu */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <span>{getCategoryLabel(categoryList, activeCategory)} Deneyleri</span>
          <span className="px-2 py-0.5 rounded-full bg-teal-100 text-[#006e75] font-mono">
            {filteredTests.length} Deney Bulundu
          </span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cihaz veya deney ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#00828a]"
          />
        </div>
      </div>

      {/* Deneyler Kart / Tablo Listesi - Tam Genişlikte 4 Sütunlu Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTests.map((test) => (
          <div
            key={test.id}
            className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-teal-400 transition-all flex flex-col justify-between overflow-hidden group"
          >
            {/* Üst Bilgi Başlığı */}
            <div className="p-4 bg-gradient-to-br from-slate-50 to-teal-50/20 border-b border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-mono font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded">
                  {test.code}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-sm line-clamp-2 leading-snug group-hover:text-[#00828a] transition-colors">
                {test.name}
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-1 truncate">
                {test.device}
              </p>
            </div>

            {/* Orta Detaylar */}
            <div className="p-4 space-y-2.5 text-xs">
              <p className="text-slate-600 line-clamp-2 text-[11px] leading-relaxed">
                {test.description}
              </p>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Test Standardı:</span>
                  <span className="font-medium text-slate-700 truncate block">
                    {test.standard || 'Kurum İçi Metot'}
                  </span>
                </div>
              </div>
            </div>

            {/* Alt Fiyat ve Başvuru Butonu */}
            <div className="p-4 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] text-slate-400 block">Birim Ücret:</span>
                <span className="text-sm font-bold font-mono text-[#006e75] tabular-nums">
                  {test.price.toLocaleString('tr-TR')} TL
                </span>
                <span className="text-[10px] text-slate-500 ml-1">/ {test.unit}</span>
              </div>

              <button
                onClick={() => handleOpenForm(test)}
                className="px-3 py-1.5 bg-[#00828a] hover:bg-[#006e75] text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1"
              >
                <span>Başvuru Yap</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

          </div>
        ))}
      </div>

      {filteredTests.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
          <Atom className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">Deney Bulunamadı</h3>
          <p className="text-xs text-slate-500 mt-1">Arama kriterlerinizi değiştiriniz.</p>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DETAYLI BAŞVURU FORMU MODALI (Ekran Görüntüsü 2 Alt & 3 Üst Sayfaları)     */}
      {/* ========================================================================= */}
      {isFormOpen && selectedTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-in fade-in">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-[#00828a] px-6 py-4 text-white flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/20 text-cyan-200">
                    {selectedTest.code}
                  </span>
                  <h2 className="text-base font-bold">YENİ ANALİZ BAŞVURUSU</h2>
                </div>
                <p className="text-xs text-teal-100 mt-0.5">
                  {selectedTest.name} · {selectedTest.device}
                </p>
              </div>

              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto flex-1 space-y-5 text-xs">
              
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* 1. Proje Bilgileri */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1 text-[#006e75]">
                  1. Proje ve Araştırmacı Bilgileri
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Araştırmacı Adı Soyadı
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ad Soyad giriniz..."
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kurumsal E-Posta
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="ornek@usak.edu.tr"
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Proje Türü *
                    </label>
                    <select
                      value={projectType}
                      onChange={(e: any) => setProjectType(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    >
                      <option value="BAP">BAP (Bilimsel Araştırma Projeleri)</option>
                      <option value="TÜBİTAK">TÜBİTAK Destekli Proje</option>
                      <option value="SANAYİ">Sanayi / Özel Sektör</option>
                      <option value="BİREYSEL">Bireysel / Lisansüstü Tez</option>
                      <option value="ÜNİVERSİTE_DIŞI">Üniversite Dışı Kurum</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Varsa Proje Kodu / No
                    </label>
                    <input
                      type="text"
                      value={projectCode}
                      onChange={(e) => setProjectCode(e.target.value)}
                      placeholder="Örn: UB-BAP-2026-XXXX veya 124M890"
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    />
                  </div>
                </div>
              </div>


              {/* P.02-FR.01 — Müşteri ve Fatura Bilgileri */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1 text-[#006e75] flex items-center justify-between">
                  <span>2. Müşteri ve Fatura Bilgileri</span>
                  <span className="text-[10px] font-mono text-slate-400 normal-case">P.02-FR.01 Analiz Talep Formu</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Müşteri Adı (kişi / firma) *</label>
                    <input value={musteriAd} onChange={(e) => setMusteriAd(e.target.value)} placeholder="Örn: ABC Tekstil A.Ş. veya Ad Soyad" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Yetkili Kişi</label>
                    <input value={yetkili} onChange={(e) => setYetkili(e.target.value)} placeholder="Firma yetkilisi adı soyadı" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Adresi *</label>
                    <input value={musteriAdres} onChange={(e) => setMusteriAdres(e.target.value)} placeholder="Açık adres" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tel / Faks / GSM *</label>
                    <input type="tel" value={musteriTel} onChange={(e) => setMusteriTel(e.target.value)} placeholder="05XX XXX XX XX" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-slate-700">Fatura türü:</span>
                  {(['BIREYSEL', 'KURUMSAL'] as const).map(t => (
                    <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                      <input type="radio" name="faturaTur" checked={faturaTur === t} onChange={() => setFaturaTur(t)} />
                      <span>{t === 'BIREYSEL' ? 'Bireysel (T.C. Kimlik No)' : 'Kurumsal (Vergi No)'}</span>
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Fatura Kişi / Firma Adı</label>
                    <input value={faturaKisi} onChange={(e) => setFaturaKisi(e.target.value)} placeholder="Boşsa müşteri adı kullanılır" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  {faturaTur === 'BIREYSEL' ? (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">T.C. Kimlik No *</label>
                      <input inputMode="numeric" maxLength={11} value={tcKimlik} onChange={(e) => setTcKimlik(e.target.value.replace(/\D/g, ''))} placeholder="11 haneli" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a] font-mono" />
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Vergi Dairesi *</label>
                        <input value={vergiDairesi} onChange={(e) => setVergiDairesi(e.target.value)} placeholder="Örn: Uşak V.D." className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Vergi No *</label>
                        <input inputMode="numeric" maxLength={10} value={vergiNo} onChange={(e) => setVergiNo(e.target.value.replace(/\D/g, ''))} placeholder="10 haneli" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a] font-mono" />
                      </div>
                    </>
                  )}
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fatura Adresi</label>
                  <input value={faturaAdres} onChange={(e) => setFaturaAdres(e.target.value)} placeholder="Boşsa müşteri adresi kullanılır" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                </div>
              </div>

              {/* P.02-FR.01 — Numune Bilgileri */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1 text-[#006e75]">
                  3. Numune Bilgileri
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Cinsi *</label>
                    <input value={numuneCinsi} onChange={(e) => setNumuneCinsi(e.target.value)} placeholder="Örn: Atıksu, pamuklu kumaş, krom tabaklı deri" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Alındığı Yer</label>
                    <input value={alindigiYer} onChange={(e) => setAlindigiYer(e.target.value)} placeholder="Örn: Arıtma tesisi çıkışı" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Miktar *</label>
                    <input value={miktar} onChange={(e) => setMiktar(e.target.value)} placeholder="Örn: 2 L, 50x50 cm, 100 g" className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Ambalaj</label>
                    <select value={ambalaj} onChange={(e) => setAmbalaj(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]">
                      <option>Plastik şişe / kap</option>
                      <option>Cam şişe (amber)</option>
                      <option>Steril kap</option>
                      <option>Kilitli poşet</option>
                      <option>Karton kutu / zarf</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Teslim Şekli</label>
                    <select value={teslimSekli} onChange={(e) => setTeslimSekli(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]">
                      <option>Elden teslim</option>
                      <option>Kargo</option>
                      <option>UBATAM personeli tarafından numune alımı</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* P.02-FR.01 — Müşteri Talepleri (Parametre / Metot / Kapsam) */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1 text-[#006e75]">
                  4. Müşteri Talepleri (Parametre / Metot / Kapsam)
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border border-slate-200">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="p-2 text-left">Parametre</th>
                        <th className="p-2 text-left">Metot</th>
                        <th className="p-2 text-left">Kapsam</th>
                        <th className="p-2 w-8"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {parametreler.map((row, i) => (
                        <tr key={i} className="border-t border-slate-200">
                          <td className="p-1.5"><input aria-label="Parametre" value={row.parametre} onChange={(e) => setParametreler(parametreler.map((r, j) => j === i ? { ...r, parametre: e.target.value } : r))} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" /></td>
                          <td className="p-1.5"><input aria-label="Metot" value={row.metot} onChange={(e) => setParametreler(parametreler.map((r, j) => j === i ? { ...r, metot: e.target.value } : r))} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]" /></td>
                          <td className="p-1.5">
                            <select aria-label="Kapsam" value={row.kapsam} onChange={(e) => setParametreler(parametreler.map((r, j) => j === i ? { ...r, kapsam: e.target.value as Kapsam } : r))} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]">
                              <option value="CEVRE">Çevre</option>
                              <option value="AKREDITE">Akredite</option>
                              <option value="AKREDITE_DEGIL">Analiz (Akredite olmayan)</option>
                            </select>
                          </td>
                          <td className="p-1.5 text-center">
                            {parametreler.length > 1 && (
                              <button type="button" aria-label="Parametreyi sil" onClick={() => setParametreler(parametreler.filter((_, j) => j !== i))} className="text-red-600 hover:text-red-800"><X className="w-4 h-4" /></button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button type="button" onClick={() => setParametreler([...parametreler, { parametre: '', metot: '', kapsam: 'AKREDITE' }])} className="text-xs font-semibold text-[#00828a] hover:underline">
                  + Parametre ekle
                </button>
                <div className="flex flex-wrap gap-6 pt-1">
                  <span className="font-semibold text-slate-700">Raporda istenenler:</span>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={olcumBelirsizligi} onChange={(e) => setOlcumBelirsizligi(e.target.checked)} /> Ölçüm belirsizliği</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={uygunlukBeyani} onChange={(e) => setUygunlukBeyani(e.target.checked)} /> Uygunluk beyanı</label>
                </div>
              </div>

              {/* 2. Numune Bilgileri */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1 text-[#006e75]">
                  5. Numune Detayları ve Saklama Koşulları
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Numune Adedi *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={sampleCount}
                      onChange={(e) => setSampleCount(parseInt(e.target.value) || 1)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs font-mono font-bold focus:ring-2 focus:ring-[#00828a]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Numune Fiziksel Durumu
                    </label>
                    <select
                      value={sampleState}
                      onChange={(e) => setSampleState(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    >
                      <option value="Sıvı / Çözelti">Sıvı / Çözelti</option>
                      <option value="Katı Toz">Katı Toz / Nanopartikül</option>
                      <option value="Kumaş / Tekstil">Kumaş / Tekstil Materyali</option>
                      <option value="İşlenmiş Deri">İşlenmiş Deri Parçası</option>
                      <option value="Su / Atıksu">Su / Atıksu Numunesi</option>
                      <option value="İnce Film / Polimer">İnce Film / Polimer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Saklama Koşulları
                    </label>
                    <select
                      value={storageCondition}
                      onChange={(e) => setStorageCondition(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    >
                      <option value="+4°C Soğukta Saklama">+4°C Soğukta Saklama</option>
                      <option value="-20°C Dondurucuda Saklama">-20°C Dondurucuda Saklama</option>
                      <option value="Oda Sıcaklığı (20-25°C)">Oda Sıcaklığı (20-25°C)</option>
                      <option value="Işıktan Korunmalı / Karanlık">Işıktan Korunmalı / Karanlık</option>
                      <option value="Desikatörde Kuru Ortam">Desikatörde Kuru Ortam</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Numune Kodları / Tanımları (Virgülle ayırınız)
                  </label>
                  <input
                    type="text"
                    value={sampleCodes}
                    onChange={(e) => setSampleCodes(e.target.value)}
                    placeholder="Örn: SMP-01, SMP-02, SMP-03..."
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                  />
                </div>
              </div>

              {/* 3. Güvenlik, Çözücü ve Tehlike Bilgisi */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1 text-[#006e75]">
                  6. Güvenlik Bilgisi ve Çözücüler
                </h4>
                
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Numunelerin Tehlike Sınıfı (Birden fazla seçilebilir):
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Zararsız', 'Yanıcı/Uçucu', 'Zehirli/Toksik', 'Aşındırıcı/Asidik', 'Biyolojik Risk', 'Radyoaktif Olmayan'].map((hazard) => {
                      const isChecked = selectedHazards.includes(hazard);
                      return (
                        <button
                          type="button"
                          key={hazard}
                          onClick={() => toggleHazard(hazard)}
                          className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                            isChecked
                              ? 'bg-red-50 text-red-800 border-red-300 font-bold'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {isChecked ? '✓ ' : ''}{hazard}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Kullanılan Çözücü / Matriks Bilgisi
                    </label>
                    <input
                      type="text"
                      value={solvents}
                      onChange={(e) => setSolvents(e.target.value)}
                      placeholder="Örn: Metanol, Su, Asetonitril, DMSO..."
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Numune İade Tercihi
                    </label>
                    <div className="flex items-center gap-4 mt-2">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="returnSamples"
                          checked={!returnSamples}
                          onChange={() => setReturnSamples(false)}
                          className="text-[#00828a]"
                        />
                        <span>Analiz sonrası imha edilsin</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="returnSamples"
                          checked={returnSamples}
                          onChange={() => setReturnSamples(true)}
                          className="text-[#00828a]"
                        />
                        <span>Tarafıma iade edilsin</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Açıklama / Özel Notlar
                  </label>
                  <textarea
                    rows={2}
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Deneyin yürütülmesi esnasında dikkat edilmesi gereken hususlar, sıcaklık aralığı, pik arama bilgisi vb."
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-[#00828a]"
                  />
                </div>
              </div>

              {/* 4. Taahhütname & Onay Kutusu */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-[#00828a] focus:ring-[#00828a]"
                  />
                  <span className="text-[11px] text-amber-900 leading-relaxed font-medium">
                    Uşak Üniversitesi UBATAM Laboratuvar Güvenlik Kuralları ve Analiz Şartnamesi uyarınca teslim ettiğim numunelerin yukarıda belirtilen kimyasal ve fiziksel özelliklere sahip olduğunu, doğru bilgi verdiğimi ve analiz bedelini ödeyeceğimi taahhüt ederim.
                  </span>
                </label>
              </div>

              {/* Hesaplanan Tutar Özeti */}
              <div className="p-3 bg-slate-100 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500">Tahmini Analiz Tutarı:</span>
                  <div className="text-sm font-bold text-slate-800">
                    {sampleCount} Adet × {selectedTest.price.toLocaleString('tr-TR')} TL
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500">Toplam Tutar:</span>
                  <div className="text-base font-bold font-mono text-[#006e75]">
                    {(sampleCount * selectedTest.price).toLocaleString('tr-TR')} TL
                  </div>
                </div>
              </div>

              {/* Modal Butonları */}
              <div className="pt-2 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg text-xs transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit" disabled={submitting}
                  className="px-5 py-2 bg-[#00828a] hover:bg-[#006e75] text-white font-bold rounded-lg text-xs shadow-md transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Başvuruyu Onayla ve Gönder</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
