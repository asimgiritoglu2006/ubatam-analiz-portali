/**
 * ÜST MENÜ ÇUBUĞU — Logo, arama kutusu, rol göstergesi (admin müşteri/memur görünümü arasında geçebilir) ve çıkış.
 */
import React from 'react';
import { 
  FlaskConical, 
  Search, 
  Bell, 
  UserCheck, 
  ShieldCheck, 
  LogOut, 
  Menu,
  ChevronDown,
  Building2,
  Database
} from 'lucide-react';
import { Role } from '../types';

interface NavbarProps {
  currentRole: Role;
  userName: string;
  accountRole: Role | 'admin';
  onToggleRole: () => void;
  pendingApprovalsCount: number;
  onLogout: () => void;
  onToggleMobileMenu: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onNavigate: (view: string) => void;
  onLoadDemoData: () => void;
  onClearData: () => void;
  hasData: boolean;
  onOpenDbSettings?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  userName,
  accountRole,
  onToggleRole,
  pendingApprovalsCount,
  onLogout,
  onToggleMobileMenu,
  searchTerm,
  onSearchChange,
  onNavigate,
  onLoadDemoData,
  onClearData,
  hasData,
  onOpenDbSettings
}) => {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#005a60] text-white shadow-md select-none w-full">
      <div className="w-full px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Sol Kısım: Hamburger & Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 rounded-lg hover:bg-[#00474c] transition-colors shrink-0"
              aria-label="Menüyü Aç"
            >
              <Menu className="w-5 h-5 text-teal-100" />
            </button>

            <button 
              onClick={() => onNavigate('dashboard')} 
              className="flex items-center gap-2 sm:gap-2.5 text-left group min-w-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-teal-200 group-hover:bg-white/20 transition-all shrink-0">
                <FlaskConical className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg sm:text-xl font-bold tracking-tight text-white font-mono">UBATAM</span>
                  <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-teal-400/20 text-cyan-200 border border-teal-300/30 shrink-0">
                    UBATAM
                  </span>
                </div>
                <p className="text-[11px] text-teal-200/80 hidden md:block truncate max-w-xs">
                  Uşak Üniversitesi UBATAM Analiz Portalı
                </p>
              </div>
            </button>
          </div>

          {/* Orta Kısım: Arama Çubuğu (Büyük Ekranlar) */}
          <div className="hidden md:flex flex-1 max-w-md mx-2 lg:mx-6">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-300" />
              <input
                type="text"
                placeholder="Cihaz, analiz no veya proforma ara..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-[#00474c]/70 border border-teal-500/30 text-white placeholder-teal-200/60 text-sm rounded-lg pl-9.5 pr-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:bg-[#003c40] transition-all"
              />
            </div>
          </div>

          {/* Sağ Kısım: Rol Değiştirici, Bildirimler, Kullanıcı Bilgisi */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Mobil Arama Butonu */}
            <button
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-[#00474c] text-teal-200 hover:text-white transition-colors"
              title="Arama Aç/Kapat"
              aria-label="Arama"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Rol göstergesi: sadece admin tıklayıp müşteri / yönetim görünümü arasında geçebilir.
                Müşteri ve memur için yalnızca rolü gösteren bir etikettir (tıklanamaz). */}
            <div className="flex items-center">
              <button
                onClick={accountRole === 'admin' ? onToggleRole : undefined}
                disabled={accountRole !== 'admin'}
                title={accountRole === 'admin' ? 'Müşteri / Admin görünümü arasında geç' : 'Hesap rolünüz'}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border disabled:cursor-default ${
                  currentRole === 'officer'
                    ? 'bg-amber-500 text-slate-900 border-amber-300 font-semibold shadow-sm'
                    : `bg-[#00474c] text-teal-100 border-teal-600/50 ${accountRole === 'admin' ? 'hover:bg-[#003e42]' : ''}`
                }`}
              >
                {currentRole === 'officer' ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-slate-900" />
                    <span className="hidden sm:inline">{accountRole === 'admin' ? 'Admin' : 'Memur'}</span>
                    <span className="sm:hidden">{accountRole === 'admin' ? 'Admin' : 'Memur'}</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 text-cyan-300" />
                    <span className="hidden sm:inline">Müşteri / Araştırmacı</span>
                    <span className="sm:hidden">Müşteri</span>
                  </>
                )}
                {pendingApprovalsCount > 0 && currentRole === 'officer' && (
                  <span className="ml-1 px-1.5 py-0.2 bg-red-600 text-white text-[10px] rounded-full font-bold">
                    {pendingApprovalsCount}
                  </span>
                )}
              </button>
            </div>

<span className="hidden lg:block text-xs text-teal-100 max-w-32 truncate">{userName}</span>
            {/* Bakiye Göstergesi */}
            <div className="hidden sm:flex items-center gap-1.5 bg-[#00474c]/80 border border-teal-600/40 px-2.5 py-1.5 rounded-lg text-xs">
              <span className="text-teal-200/70">Bakiye:</span>
              <span className="font-semibold text-cyan-200 font-mono tabular-nums">0.00 TL</span>
            </div>

            {/* Bildirim İkonu */}
            <button 
              onClick={() => onNavigate('analyses')}
              className="relative p-2 rounded-lg hover:bg-[#00474c] text-teal-200 hover:text-white transition-colors"
              title="Bildirimler"
            >
              <Bell className="w-4 h-4" />
              {pendingApprovalsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400"></span>
              )}
            </button>

            {/* Veritabanı Ayarları Butonu */}
            {onOpenDbSettings && (
              <button 
                onClick={onOpenDbSettings}
                className="p-2 rounded-lg hover:bg-[#00474c] text-teal-200 hover:text-white transition-colors"
                title="MySQL Veritabanı Ayarları"
                aria-label="Veritabanı Ayarları"
              >
                <Database className="w-4 h-4 text-cyan-300" />
              </button>
            )}

            {/* Çıkış Yap Butonu */}
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-medium text-teal-200 hover:text-white hover:bg-[#00474c] transition-colors border border-transparent hover:border-teal-600/40"
              title="Çıkış Yap / Giriş Ekranına Dön"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Çıkış</span>
            </button>

          </div>

        </div>
      </div>

      {/* Mobil Arama Çubuğu */}
      {isMobileSearchOpen && (
        <div className="md:hidden px-3 py-2 border-t border-teal-600/40 bg-[#004e53] animate-in slide-in-from-top-2">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-teal-300" />
            <input
              type="text"
              placeholder="Cihaz, analiz no veya proforma ara..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              autoFocus
              className="w-full bg-[#003c40] border border-teal-400/40 text-white placeholder-teal-200/60 text-xs rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition-all"
            />
          </div>
        </div>
      )}
    </header>
  );
};
