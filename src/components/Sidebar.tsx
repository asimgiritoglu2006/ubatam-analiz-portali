/**
 * SOL MENÜ — Sayfalar arası geçiş. Memur/admin menüleri (onay paneli, kategori yönetimi, yetki yönetimi) sadece yetkililere görünür.
 */
import React from 'react';
import { 
  Home, 
  FlaskConical, 
  FileSpreadsheet, 
  FileCheck2, 
  Activity, 
  Banknote, 
  Building, 
  UploadCloud, 
  MessageSquare, 
  ChevronRight, 
  ChevronDown,
  Layers,
  Droplets,
  Atom,
  Scissors,
  ShieldCheck,
  Building2,
  BarChart3,
  Settings,
  X
} from 'lucide-react';
import { Category, CategoryKey, Role } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface SidebarProps {
  canManageUsers: boolean;
  currentView: string;
  onNavigate: (view: string, subCategory?: CategoryKey) => void;
  selectedCategory?: CategoryKey;
  categories: Category[];
  currentRole: Role;
  pendingApprovalsCount: number;
  totalAnalysesCount: number;
  approvedProformasCount: number;
  onTopUpClick?: () => void;
  onCloseMobileMenu?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  canManageUsers,
  currentView,
  onNavigate,
  selectedCategory,
  categories,
  currentRole,
  pendingApprovalsCount,
  totalAnalysesCount,
  approvedProformasCount,
  onCloseMobileMenu
}) => {
  const [testSubMenuOpen, setTestSubMenuOpen] = React.useState(true);

  // Varsayılan 4 kategori + sonradan eklenenler
  const subCategories: { id: CategoryKey; label: string; icon: React.ReactNode }[] = categories.map((c) => ({
    id: c.id,
    label: c.label,
    icon: <CategoryIcon id={c.id} className="w-3.5 h-3.5" />
  }));

  return (
    <aside className="w-64 sm:w-72 bg-[#00828a] text-white flex flex-col shrink-0 h-full overflow-hidden shadow-lg select-none border-r border-teal-700/30">
      
      {/* Kurumsal Başlık Alanı - Kişisel Bilgi Kutucukları Kaldırıldı, Sadece Uşak Üniversitesi UBATAM */}
      <div className="p-4 bg-[#00737a] border-b border-teal-600/40 shrink-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-teal-100 shadow-inner shrink-0">
            <FlaskConical className="w-5 h-5 text-cyan-200" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-wide text-white uppercase">UBATAM</span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-400 text-slate-900 font-mono">UBATAM</span>
            </div>
            <p className="text-[11px] text-teal-100 font-semibold truncate mt-0.5">
              Uşak Üniversitesi
            </p>
            <p className="text-[10px] text-teal-200/80 truncate">
              {currentRole === 'officer' ? 'Laboratuvar Yönetim Birimi' : 'Merkezi Araştırma Portalı'}
            </p>
          </div>
        </div>
        {onCloseMobileMenu && (
          <button
            onClick={onCloseMobileMenu}
            className="md:hidden p-1.5 rounded-lg text-teal-200 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            title="Menüyü Kapat"
            aria-label="Menüyü Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigasyon Menüsü - Sadece İçindeki Elemanlar Kayar (overflow-y-auto) */}
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto min-h-0 text-sm">
        
        {/* 1. Ana Sayfa */}
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'dashboard'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <Home className="w-4 h-4 text-teal-200" />
          <span>Ana Sayfa</span>
        </button>

        {/* 2. Yeni Test / Analiz Başvurusu (Alt Sekmeli: Tekstil, Kimyasal, Su / atıksu, Deri) */}
        <div>
          <button
            onClick={() => {
              setTestSubMenuOpen(!testSubMenuOpen);
              if (currentView !== 'new_test') {
                onNavigate('new_test', 'tekstil');
              }
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-all ${
              currentView === 'new_test'
                ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
                : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <FlaskConical className="w-4 h-4 text-teal-200" />
              <span>Yeni Test / Analiz Başvurusu</span>
            </div>
            {testSubMenuOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-teal-200" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-teal-200" />
            )}
          </button>

          {/* Alt Sekmeler (Tekstil, Kimyasal, Su/atıksu, Deri) */}
          {testSubMenuOpen && (
            <div className="pl-6 pr-2 py-1 space-y-0.5 mt-0.5 bg-[#006f75]/40 rounded-lg">
              {subCategories.map((sub) => {
                const isActive = currentView === 'new_test' && selectedCategory === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => onNavigate('new_test', sub.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
                      isActive
                        ? 'bg-cyan-400 text-slate-900 font-bold shadow-sm'
                        : 'text-teal-100 hover:bg-[#007b82] hover:text-white'
                    }`}
                  >
                    {sub.icon}
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Proforma Talebi (Çoklu Proforma Talebi & İskonto) */}
        <button
          onClick={() => onNavigate('proforma_request')}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'proforma_request'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-4 h-4 text-teal-200" />
            <span>Proforma Talebi</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 bg-amber-400 text-slate-900 font-bold rounded">
            İskontolu
          </span>
        </button>

        {/* 4. Onaylanmış Proformalar */}
        <button
          onClick={() => onNavigate('approved_proformas')}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'approved_proformas'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <FileCheck2 className="w-4 h-4 text-teal-200" />
            <span>Onaylanmış Proformalar</span>
          </div>
          {approvedProformasCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 bg-white/20 text-white font-semibold rounded-full font-mono">
              {approvedProformasCount}
            </span>
          )}
        </button>

        {/* 5. Analizlerim (4 Aşamalı Süreç) */}
        <button
          onClick={() => onNavigate('analyses')}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'analyses'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <Activity className="w-4 h-4 text-teal-200" />
            <span>Analizlerim</span>
          </div>
          {totalAnalysesCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 bg-white/20 text-white font-semibold rounded-full font-mono">
              {totalAnalysesCount}
            </span>
          )}
        </button>

        {/* 5b. Analiz İstatistikleri */}
        <button
          onClick={() => onNavigate('statistics')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'statistics'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-teal-200" />
          <span>Analiz İstatistikleri</span>
        </button>

        {/* 6. Analiz Fiyat Listesi */}
        <button
          onClick={() => onNavigate('prices')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'prices'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <Banknote className="w-4 h-4 text-teal-200" />
          <span>Analiz Fiyat Listesi</span>
        </button>

        {/* 7. Banka Hesap Bilgilerimiz */}
        <button
          onClick={() => onNavigate('bank_accounts')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'bank_accounts'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <Building className="w-4 h-4 text-teal-200" />
          <span>Banka Hesap Bilgilerimiz</span>
        </button>

        {/* 8. Dosya Yükleme */}
        <button
          onClick={() => onNavigate('file_upload')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'file_upload'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <UploadCloud className="w-4 h-4 text-teal-200" />
          <span>Dosya Yükleme</span>
        </button>

        {/* 9. İstek / Şikayet / Geri bildirim */}
        <button
          onClick={() => onNavigate('feedback')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
            currentView === 'feedback'
              ? 'bg-[#005a60] text-white font-semibold shadow-inner border-l-4 border-cyan-300'
              : 'text-teal-50 hover:bg-[#00737a] hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-teal-200" />
          <span>İstek / Şikayet / Geri bildirim</span>
        </button>

        {canManageUsers && <button onClick={() => onNavigate('user_admin')} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left text-xs font-semibold ${currentView === 'user_admin' ? 'bg-amber-500 text-slate-900' : 'bg-teal-900/40 text-amber-200 hover:bg-teal-900/60'}`}><ShieldCheck className="w-4 h-4"/>Kullanıcı / Yetki Yönetimi</button>}

        {/* 10. Memur Onay Havuzu (Yetkili Memur Ekranı) */}
        {currentRole === 'officer' && (<div className="pt-3 mt-3 border-t border-teal-600/50 space-y-1">
          <button
            onClick={() => onNavigate('officer_approval')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-all ${
              currentView === 'officer_approval'
                ? 'bg-amber-500 text-slate-900 font-bold shadow-md'
                : 'bg-teal-900/40 text-amber-200 hover:bg-teal-900/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span className="text-xs">Memur Onay Paneli</span>
            </div>
            {pendingApprovalsCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 bg-red-600 text-white font-bold rounded-full">
                {pendingApprovalsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigate('category_admin')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
              currentView === 'category_admin'
                ? 'bg-amber-500 text-slate-900 font-bold shadow-md'
                : 'bg-teal-900/40 text-amber-200 hover:bg-teal-900/60'
            }`}
          >
            <Settings className="w-4 h-4 text-amber-300" />
            <span className="text-xs">Kategori / Deney Yönetimi</span>
          </button>
        </div>)}

      </nav>

      {/* Alt Bilgi */}
      <div className="shrink-0 p-3 bg-[#006b71] text-[11px] text-teal-100/70 text-center border-t border-teal-600/40">
        <p className="font-semibold text-teal-100">UBATAM · Uşak Üniversitesi</p>
        <p className="text-[10px] mt-0.5">© 2026 Uşak Üniversitesi</p>
      </div>

    </aside>
  );
};
