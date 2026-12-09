/**
 * BANKA HESAP BİLGİLERİ / ÖDEME — IBAN ile havale bilgileri ve İyzico online ödeme sekmesi.
 */
import React, { useState } from 'react';
import { Building, Copy, Check, AlertCircle, UploadCloud, ArrowRight, ShieldCheck, CreditCard, Banknote } from 'lucide-react';
import { BANK_DETAILS } from '../data/mockData';
import { AnalysisApplication, ProformaRequest } from '../types';
import { OnlinePaymentPanel } from './OnlinePaymentPanel';

interface BankAccountsViewProps {
  onNavigateToUpload: () => void;
  proformas: ProformaRequest[];
  applications: AnalysisApplication[];
  isOfficer: boolean;
  initialTab?: 'iban' | 'online';
}

export const BankAccountsView: React.FC<BankAccountsViewProps> = ({
  onNavigateToUpload,
  proformas,
  applications,
  isOfficer,
  initialTab = 'iban'
}) => {
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'iban' | 'online'>(initialTab);

  const handleCopyIban = () => {
    navigator.clipboard.writeText(BANK_DETAILS.iban.replace(/\s+/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Building className="w-5 h-5 text-[#00828a]" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Banka Hesap Bilgilerimiz
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          UBATAM laboratuvar analiz ve test ücretlerinizi Uşak Üniversitesi Döner Sermaye İşletmesi resmi banka hesabına havale/EFT ile veya web sitesi üzerinden online (kart ile) ödeyebilirsiniz.
        </p>

        {/* Ödeme yöntemi sekmeleri */}
        <div className="mt-4 inline-flex p-1 bg-slate-100 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setTab('iban')}
            className={`px-4 py-2 rounded-md flex items-center gap-1.5 transition-all ${tab === 'iban' ? 'bg-[#00828a] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
          >
            <Banknote className="w-4 h-4" />
            <span>IBAN / Havale-EFT</span>
          </button>
          <button
            onClick={() => setTab('online')}
            className={`px-4 py-2 rounded-md flex items-center gap-1.5 transition-all ${tab === 'online' ? 'bg-[#00828a] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Online Ödeme (Kart)</span>
          </button>
        </div>
      </div>

      {tab === 'online' && (
        <OnlinePaymentPanel
          proformas={proformas}
          applications={applications}
          isOfficer={isOfficer}
        />
      )}

      {tab === 'iban' && (
        <>

      {/* Resmi Hesap Kartı */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
        
        {/* Üst Kısım: Ziraat Bankası ve Logo */}
        <div className="bg-[#00828a] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-teal-200 font-bold mb-1">
              Resmi Tahsilat Hesabı
            </div>
            <h2 className="text-lg font-bold">
              {BANK_DETAILS.bankName}
            </h2>
            <p className="text-xs text-teal-100 mt-0.5">
              {BANK_DETAILS.branch}
            </p>
          </div>

          <div className="px-3 py-1.5 bg-white/10 rounded-lg border border-white/20 text-xs font-mono font-semibold self-start sm:self-auto">
            Para Birimi: {BANK_DETAILS.currency}
          </div>
        </div>

        {/* Detaylar */}
        <div className="p-6 space-y-6">
          
          {/* IBAN KUTUSU */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Uluslararası Banka Hesap Numarası (IBAN):
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-lg font-mono font-bold text-slate-900 tracking-wider">
                {BANK_DETAILS.iban}
              </span>
              <button
                onClick={handleCopyIban}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#00828a] hover:bg-[#006e75] text-white shadow-sm'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Kopyalandı!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>IBAN Kopyala</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Hesap Sahibi ve Vergi Bilgileri Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 block mb-1">Hesap Sahibi / Unvan:</span>
              <span className="font-bold text-slate-900 leading-snug block">
                {BANK_DETAILS.accountName}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 block mb-1">Vergi Dairesi ve Vergi No:</span>
              <span className="font-bold text-slate-900 block font-mono">
                {BANK_DETAILS.taxOffice} / {BANK_DETAILS.taxNumber}
              </span>
            </div>
          </div>

          {/* Açıklama Alanı Kuralı (Kritik Uyarı!) */}
          <div className="p-4 bg-amber-50/80 border border-amber-300 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 leading-relaxed">
              <span className="font-bold block text-amber-900 mb-1">
                Önemli Açıklama Formatı Kuralı:
              </span>
              {BANK_DETAILS.descriptionNote}
            </div>
          </div>

          {/* Dekont Yükleme Yönlendirmesi */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Ödemenizi yaptıktan sonra banka dekontunu sisteme yükleyiniz.
            </span>
            <button
              onClick={onNavigateToUpload}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <UploadCloud className="w-4 h-4 text-cyan-300" />
              <span>Dekont Yükle (Dosya Yükleme)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
        </>
      )}

    </div>
  );
};
