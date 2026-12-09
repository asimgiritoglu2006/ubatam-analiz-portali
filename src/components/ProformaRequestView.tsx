/**
 * ÇOKLU PROFORMA TALEBİ — Müşteri birden fazla deney ekleyip fiyat teklifi ister.
 * 5-9 numunede %10, 10 ve üzeri numunede %20 iskonto uygulanır (sunucu da aynı kuralla tekrar hesaplar).
 */
import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  PlusCircle, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  Send, 
  AlertCircle, 
  HelpCircle,
  FileText,
  Calculator,
  ArrowRight,
  ShieldCheck,
  Building,
  X
} from 'lucide-react';
import { LabTest, ProformaItem, ProformaRequest } from '../types';

interface ProformaRequestViewProps {
  tests: LabTest[];
  onSubmitProforma: (proforma: Omit<ProformaRequest, 'id' | 'proformaNo' | 'createdAt' | 'status'>) => Promise<string | null>;
  onNavigateToApproved: () => void;
  onNavigateToOfficer: () => void;
}

export const ProformaRequestView: React.FC<ProformaRequestViewProps> = ({
  tests,
  onSubmitProforma,
  onNavigateToApproved,
  onNavigateToOfficer
}) => {
  // Çoklu Proforma Kalemleri (Full Boş Başlangıç)
  const [items, setItems] = useState<ProformaItem[]>([]);

  // Modal Durumu (Ekran Görüntüsü 4. Sayfa: Cihaz Ekleme Modalı)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTestId, setSelectedTestId] = useState(tests[0]?.id || '');
  const [modalProjectType, setModalProjectType] = useState<'BAP' | 'TÜBİTAK' | 'SANAYİ' | 'BİREYSEL' | 'ÜNİVERSİTE_DIŞI'>('BAP');
  const [modalProjectCode, setModalProjectCode] = useState('');
  const [modalUnitType, setModalUnitType] = useState('Numune Adedi');
  const [modalQuantity, setModalQuantity] = useState<number>(1);
  const [modalCustomNote, setModalCustomNote] = useState('');

  // Proforma Müşteri Bilgileri (Full Boş)
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [submittedSuccessNo, setSubmittedSuccessNo] = useState<string | null>(null);

  // İskonto Hesaplama Motoru (11 Deney Kuralı!)
  const calculateItemDiscount = (test: LabTest, qty: number, unitPrice: number) => {
    if (!test.discountEligible) {
      return { rate: 0, amount: 0 };
    }
    // 11 deney için kural:
    // 5 - 9 numune: %10
    // 10+ numune: %20
    if (qty >= 10) {
      const discount = (unitPrice * qty) * 0.20;
      return { rate: 0.20, amount: discount };
    } else if (qty >= 5) {
      const discount = (unitPrice * qty) * 0.10;
      return { rate: 0.10, amount: discount };
    }
    return { rate: 0, amount: 0 };
  };

  // Yeni Cihaz/Deney Ekleme
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const test = tests.find(t => t.id === selectedTestId);
    if (!test) return;

    const { rate, amount } = calculateItemDiscount(test, modalQuantity, test.price);
    const subtotal = test.price * modalQuantity;
    const net = subtotal - amount;

    const newItem: ProformaItem = {
      id: 'item-' + Date.now(),
      testId: test.id,
      testName: test.name,
      device: test.device,
      projectType: modalProjectType,
      projectCode: modalProjectCode.trim() || undefined,
      unitType: modalUnitType,
      quantity: modalQuantity,
      unitPrice: test.price,
      discountRate: rate,
      discountAmount: amount,
      netPrice: net,
      customNote: modalCustomNote.trim() || undefined
    };

    setItems([...items, newItem]);
    setIsModalOpen(false);
    setModalCustomNote('');
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  // Toplam Hesaplamaları
  const rawSubtotal = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const totalDiscount = items.reduce((sum, item) => sum + item.discountAmount, 0);
  const discountedSubtotal = rawSubtotal - totalDiscount;
  const taxAmount = discountedSubtotal * 0.20; // %20 KDV
  const grandTotal = discountedSubtotal + taxAmount;

  // Proformayı Memur Onayına Gönder
  const handleSubmitProforma = async () => {
    if (items.length === 0) {
      alert('Lütfen en az bir cihaz / analiz kalemi ekleyiniz.');
      return;
    }


    const newNo = await onSubmitProforma({
      customerName,
      customerEmail,
      customerPhone,
      institution,
      projectType: items[0]?.projectType || 'BAP',
      items,
      subtotal: rawSubtotal,
      totalDiscount,
      taxAmount,
      grandTotal
    });

    if (newNo) setSubmittedSuccessNo(newNo);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Çoklu Proforma Talebi
            </h1>
            <span className="text-xs bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-300">
              11 Deney İskontolu
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Teklif almak istediğiniz analiz ve cihazları ekleyin. Talebiniz laboratuvar memur onayına gidecek ve onaylandıktan sonra resmi proforma faturanız oluşturulacaktır.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#00828a] hover:bg-[#006e75] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Cihaz / Deney Ekle</span>
          </button>
        </div>
      </div>

      {/* Başarılı Gönderim Bilgilendirme Banner'ı */}
      {submittedSuccessNo && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-emerald-950">
                Proforma Talebiniz Başarıyla Alındı ve Memur Onayına Gönderildi!
              </h3>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                Talep Numaranız: <span className="font-mono font-bold">{submittedSuccessNo}</span>. UBATAM iş akışı gereği, talebiniz yetkili laboratuvar memurunun inceleme havuzuna iletilmiştir. Memur onayladıktan sonra <strong>"Onaylanmış Proformalar"</strong> sekmesinden antetli resmi PDF proforma faturanıza erişebilirsiniz.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-emerald-200/60">
            <button
              onClick={onNavigateToApproved}
              className="text-xs font-bold px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors flex items-center gap-1"
            >
              <span>Onaylanmış Proformaları Gör</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onNavigateToOfficer}
              className="text-xs font-semibold px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg transition-colors flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Memur Rolüne Geçip Şimdi Onayla (Test)</span>
            </button>
          </div>
        </div>
      )}

      {/* 11 Deney İskonto Kuralı Bilgi Kutusu (PDF Sayfa 3 Kuralı) */}
      <div className="bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200 rounded-xl p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#00828a] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <span className="font-bold text-[#006e75]">Belli Sayıda Numunede İskonto Kuralı: </span>
          Laboratuvarımız bünyesinde tanımlı <strong>11 temel analizde</strong> (Q-TOF LC/MS, GC-MS, SEM, TEM, ICP-MS, HPLC, FT-IR, XRD, AFM, Tekstil Mukavemet, Su KOİ/BOİ) <strong>5-9 adet</strong> arası numunede <strong>%10</strong>, <strong>10 ve üzeri</strong> numunede ise <strong>%20 iskonto</strong> otomatik hesaplanarak proformaya yansıtılır.
        </div>
      </div>

      {/* Müşteri ve Proje Temel Bilgileri */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 text-[#006e75]">
          Fatura & Talep Sahibi Bilgileri
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Araştırmacı Adı Soyadı</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ad Soyad giriniz..."
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Kurumsal E-Posta</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="ornek@usak.edu.tr"
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Telefon Numarası</label>
            <input
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="05XX XXX XX XX"
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Kurum / Üniversite</label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Uşak Üniversitesi"
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Eklenen Cihaz / Deney Kalemleri Tablosu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#00828a]" />
            <h3 className="text-sm font-bold text-slate-900">
              Proforma Kalemleri ({items.length} Kalem)
            </h3>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="text-xs font-bold text-[#00828a] hover:underline flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Yeni Kalem Ekle</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Cihaz / Deney Adı</th>
                <th className="py-3 px-4">Proje Türü / Kodu</th>
                <th className="py-3 px-4">Adet / Birim</th>
                <th className="py-3 px-4 text-right">Birim Fiyat</th>
                <th className="py-3 px-4 text-center">İskonto Durumu</th>
                <th className="py-3 px-4 text-right">Net Tutar</th>
                <th className="py-3 px-4 text-center">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    <FileSpreadsheet className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-xs text-slate-700">Henüz Cihaz veya Deney Kalemi Eklenmedi</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Yukarıdaki "+ Cihaz / Deney Ekle" butonuna tıklayarak proformanıza teklif kalemleri ekleyebilirsiniz.</p>
                  </td>
                </tr>
              )}
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  
                  {/* Cihaz Adı */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{item.testName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{item.device}</div>
                    {item.customNote && (
                      <div className="text-[10px] text-teal-800 italic mt-0.5">
                        Not: {item.customNote}
                      </div>
                    )}
                  </td>

                  {/* Proje Türü */}
                  <td className="py-3.5 px-4 font-mono">
                    <span className="font-semibold text-slate-800">{item.projectType}</span>
                    {item.projectCode && (
                      <span className="text-slate-500 block text-[10px]">{item.projectCode}</span>
                    )}
                  </td>

                  {/* Adet */}
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800 tabular-nums">
                    {item.quantity} {item.unitType}
                  </td>

                  {/* Birim Fiyat */}
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {item.unitPrice.toLocaleString('tr-TR')} TL
                  </td>

                  {/* İskonto */}
                  <td className="py-3.5 px-4 text-center">
                    {item.discountRate > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                        <Sparkles className="w-2.5 h-2.5 text-amber-700" />
                        %{Math.round(item.discountRate * 100)} İskonto (-{item.discountAmount.toLocaleString('tr-TR')} TL)
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">İskonto Yok</span>
                    )}
                  </td>

                  {/* Net Tutar */}
                  <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#006e75]">
                    {item.netPrice.toLocaleString('tr-TR')} TL
                  </td>

                  {/* Sil Butonu */}
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                      title="Kalemi Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fiyat Toplam Özeti ve Onaya Gönder Butonu */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600"></span>
              <span>Proforma talebi onaylandıktan sonra 30 gün geçerlidir.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Fiyatlara %20 KDV dahil edilmiştir.</span>
            </div>
          </div>

          {/* Toplam Kutusu */}
          <div className="w-full md:w-80 space-y-2 text-xs bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex justify-between text-slate-600">
              <span>Ara Toplam:</span>
              <span className="font-mono tabular-nums">{rawSubtotal.toLocaleString('tr-TR')} TL</span>
            </div>

            {totalDiscount > 0 && (
              <div className="flex justify-between text-amber-700 font-semibold">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Toplam İskonto İndirimi:
                </span>
                <span className="font-mono tabular-nums">-{totalDiscount.toLocaleString('tr-TR')} TL</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>KDV Tutarı (%20):</span>
              <span className="font-mono tabular-nums">{taxAmount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} TL</span>
            </div>

            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
              <span>Genel Toplam:</span>
              <span className="font-mono text-base text-[#006e75] tabular-nums">
                {grandTotal.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} TL
              </span>
            </div>

            <button
              onClick={handleSubmitProforma}
              disabled={items.length === 0}
              className="w-full mt-3 py-2.5 bg-[#00828a] hover:bg-[#006e75] disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Proforma Talebini Onaya Gönder</span>
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* CIHAZ / DENEY EKLEME MODALI (Ekran Görüntüsü 4. Sayfadaki Form Birebir)     */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-[#00828a] px-5 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Proformaya Cihaz / Deney Ekle</h3>
                <p className="text-[11px] text-teal-100 mt-0.5">
                  Laboratuvar cihazı ve parametreleri seçiniz
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form (Page 4 Ekran Görüntüsü Alanları) */}
            <form onSubmit={handleAddItem} className="p-5 space-y-4 text-xs">
              
              {/* Cihaz Dropdown */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cihaz / Deney Adı *
                </label>
                <select
                  value={selectedTestId}
                  onChange={(e) => setSelectedTestId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#00828a]"
                >
                  {tests.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.device}) {t.discountEligible ? '⭐ [11 İskontolu Deney]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Proje Türü */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Proje Türü *
                  </label>
                  <select
                    value={modalProjectType}
                    onChange={(e: any) => setModalProjectType(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#00828a]"
                  >
                    <option value="BAP">BAP</option>
                    <option value="TÜBİTAK">TÜBİTAK</option>
                    <option value="SANAYİ">Sanayi</option>
                    <option value="BİREYSEL">Bireysel</option>
                    <option value="ÜNİVERSİTE_DIŞI">Üniversite Dışı</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Varsa Proje Kodu
                  </label>
                  <input
                    type="text"
                    value={modalProjectCode}
                    onChange={(e) => setModalProjectCode(e.target.value)}
                    placeholder="Örn: UB-BAP-2026-XXXX"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#00828a]"
                  />
                </div>
              </div>

              {/* Fiyatlandırma Birimi ve Adet */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Fiyatlandırma Birimi
                  </label>
                  <select
                    value={modalUnitType}
                    onChange={(e) => setModalUnitType(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
                  >
                    <option value="Numune Adedi">Numune Adedi</option>
                    <option value="Saat">Saat</option>
                    <option value="Adet">Adet</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Birimi (Numune Sayısı) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={modalQuantity}
                    onChange={(e) => setModalQuantity(parseInt(e.target.value) || 1)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:ring-2 focus:ring-[#00828a]"
                  />
                </div>
              </div>

              {/* Dinamik İskonto Önizlemesi */}
              {(() => {
                const currentTest = tests.find(t => t.id === selectedTestId);
                if (currentTest?.discountEligible) {
                  const is20 = modalQuantity >= 10;
                  const is10 = modalQuantity >= 5 && modalQuantity < 10;
                  return (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-[11px] text-amber-900">
                      <div className="font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                        11 İskontolu Deney Kapsamında!
                      </div>
                      <p className="mt-0.5">
                        {is20 && '🎉 10+ numune seçtiniz: %20 iskonto uygulanacak!'}
                        {is10 && '✨ 5-9 numune seçtiniz: %10 iskonto uygulanacak!'}
                        {!is20 && !is10 && '💡 5 veya daha fazla numune seçerek %10-%20 iskonto kazanabilirsiniz.'}
                      </p>
                    </div>
                  );
                }
                return null;
              })()}

              {/* Özel Not */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Özel Not
                </label>
                <textarea
                  rows={2}
                  value={modalCustomNote}
                  onChange={(e) => setModalCustomNote(e.target.value)}
                  placeholder="Çözücü, ön hazırlık veya özel şartlar..."
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
                />
              </div>

              {/* Butonlar */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-100"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#00828a] hover:bg-[#006e75] text-white font-bold rounded-lg shadow-sm"
                >
                  Ekle
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
