/**
 * ANA UYGULAMA BİLEŞENİ
 * Tüm sayfaların durumunu (state) tutar: oturum, başvurular, proformalar, açık pencereler.
 * Sol menüden seçilen sayfayı (currentView) gösterir ve veritabanı ile senkronize olur.
 * Rol mantığı: müşteri (customer) / memur (officer) / admin.
 */
import { UserManagementView } from './components/UserManagementView';
import { apiFetch, sessionRequest, SessionUser } from './services/auth';
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { 
  LAB_TESTS, 
  INITIAL_PROFORMAS, 
  INITIAL_APPLICATIONS, 
  INITIAL_FILES, 
  INITIAL_FEEDBACK,
  SAMPLE_APPLICATIONS,
  SAMPLE_PROFORMAS,
  SAMPLE_FILES,
  DEFAULT_CATEGORIES
} from './data/mockData';
import { 
  CategoryKey, 
  Role, 
  AnalysisApplication, 
  ProformaRequest, 
  AnalysisStage, 
  UploadedFile, 
  FeedbackMessage,
  Category,
  LabTest,
  NumuneKabul
} from './types';
import { slugifyCategory, resolveAppCategory } from './utils/categories';
import { 
  checkDatabaseConnection, 
  fetchApplicationsFromDb, 
  saveApplicationToDb, 
  updateApplicationStatusInDb, 
  seedDemoDataInDb, 
  clearDataInDb, 
  DatabaseStatus 
} from './services/api';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { NewApplicationView } from './components/NewApplicationView';
import { ProformaRequestView } from './components/ProformaRequestView';
import { ApprovedProformasView } from './components/ApprovedProformasView';
import { MyAnalysesView } from './components/MyAnalysesView';
import { PriceListView } from './components/PriceListView';
import { BankAccountsView } from './components/BankAccountsView';
import { FileUploadView } from './components/FileUploadView';
import { FeedbackView } from './components/FeedbackView';
import { StatisticsView } from './components/StatisticsView';
import { CategoryManagementView } from './components/CategoryManagementView';
// Resmî belge pencereleri yalnızca açıldıklarında indirilir (ilk açılış daha hızlı olur)
const TalepFormuModal = lazy(() => import('./components/TalepFormuModal').then(m => ({ default: m.TalepFormuModal })));
const TeklifSozlesmeModal = lazy(() => import('./components/TeklifSozlesmeModal').then(m => ({ default: m.TeklifSozlesmeModal })));
import { SatisfactionSurveyView } from './components/SatisfactionSurveyView';
import { OfficerApprovalModal } from './components/OfficerApprovalModal';
import { ProformaDocumentModal } from './components/ProformaDocumentModal';
import { ReportDocumentModal } from './components/ReportDocumentModal';
import { AnalysisDetailModal } from './components/AnalysisDetailModal';
import { AuthModal } from './components/AuthModal';
import { Database, Server, CheckCircle2, AlertCircle, RefreshCw, X, Check } from 'lucide-react';

async function saveCatalog(kind: string, data: {id: string}, action: string) {
  const response = await apiFetch('./api/catalog.php', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({kind, id: data.id, data, action}) });
  const result = await response.json();
  if (!result.success) throw new Error(result.error || 'Veritabanına kaydedilemedi.');
}

export default function App() {
  const accountVersion = useRef(0);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  // Navigation & Role State
  // Şu an ekranda gösterilen sayfa (sol menüden seçilir)
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('tekstil');
  const [currentRole, setCurrentRole] = useState<Role>('customer');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Yeni kategori / deney / online ödeme kayıtları (tarayıcıda saklanır)
  const loadLocal = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  };
  const saveLocal = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* depolama dolu/kapalıysa sessizce geç */
    }
  };

  const [customCategories, setCustomCategories] = useState<Category[]>(() => loadLocal<Category[]>('ubatam_custom_categories', []));
  const [customTests, setCustomTests] = useState<LabTest[]>(() => loadLocal<LabTest[]>('ubatam_custom_tests', []));

  const categories: Category[] = [...DEFAULT_CATEGORIES, ...customCategories];
  const allTests: LabTest[] = [...LAB_TESTS, ...customTests];

  const handleAddCategory = async (label: string, desc: string): Promise<string | null> => {
    const name = label.trim();
    if (name.length < 2) return 'Kategori adı en az 2 karakter olmalıdır.';
    const id = slugifyCategory(name);
    if (!id) return 'Kategori adı geçerli harf veya rakam içermelidir.';
    if (categories.some(c => c.id === id || c.label.toLowerCase() === name.toLowerCase())) {
      return 'Bu isimde bir kategori zaten var.';
    }
    const next = [...customCategories, { id, label: name, desc: desc.trim() || undefined, custom: true }];
    try { await saveCatalog('categories', next.find(c => c.id === id) || { id }, next.some(c => c.id === id) ? 'save' : 'delete'); } catch (e) { return String(e); }
    setCustomCategories(next);
    saveLocal('ubatam_custom_categories', next);
    return null;
  };

  const handleRemoveCategory = async (id: string): Promise<string | null> => {
    const cat = customCategories.find(c => c.id === id);
    if (!cat) return 'Yerleşik kategoriler silinemez.';
    if (allTests.some(t => t.category === id)) return 'Bu kategoride deney var. Önce deneyleri silmelisiniz.';
    if (applications.some(a => resolveAppCategory(a, allTests) === id)) return 'Bu kategoriye ait analiz başvuruları var, silinemez.';
    const next = customCategories.filter(c => c.id !== id);
    try { await saveCatalog('categories', next.find(c => c.id === id) || { id }, next.some(c => c.id === id) ? 'save' : 'delete'); } catch (e) { return String(e); }
    setCustomCategories(next);
    saveLocal('ubatam_custom_categories', next);
    if (selectedCategory === id) setSelectedCategory('tekstil');
    return null;
  };

  const handleAddTest = async (test: Omit<LabTest, 'id'>) => {
    const next = [...customTests, { ...test, id: 'custom-' + Date.now() }];
    await saveCatalog('tests', next[next.length - 1], 'save');
    setCustomTests(next);
    saveLocal('ubatam_custom_tests', next);
  };

  const handleRemoveTest = async (id: string) => {
    const next = customTests.filter(t => t.id !== id);
    await saveCatalog('tests', { id }, 'delete');
    setCustomTests(next);
    saveLocal('ubatam_custom_tests', next);
  };


  // Veritabanı ve XAMPP Durumu
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({
    isConnected: false,
    database: 'ubatam_db',
    server: 'XAMPP Kontrol Ediliyor...',
    applicationCount: 0,
    message: 'Veritabanı durumu sorgulanıyor...'
  });
  const [isDbModalOpen, setIsDbModalOpen] = useState<boolean>(false);
  const [dbToastMessage, setDbToastMessage] = useState<string | null>(null);

  // Application & Proforma State
  const [applications, setApplications] = useState<AnalysisApplication[]>([]);
  const [proformas, setProformas] = useState<ProformaRequest[]>(INITIAL_PROFORMAS);
  const [files, setFiles] = useState<UploadedFile[]>(INITIAL_FILES);
  const [feedbackList, setFeedbackList] = useState<FeedbackMessage[]>(INITIAL_FEEDBACK);

  // Active Modals
  const [selectedProformaForDoc, setSelectedProformaForDoc] = useState<ProformaRequest | null>(null);
  const [selectedAppForReport, setSelectedAppForReport] = useState<AnalysisApplication | null>(null);
  const [selectedAppForDetail, setSelectedAppForDetail] = useState<AnalysisApplication | null>(null);
  const [isOfficerModalOpen, setIsOfficerModalOpen] = useState<boolean>(false);
  const [talepFormuApp, setTalepFormuApp] = useState<AnalysisApplication | null>(null);
  const [contractProforma, setContractProforma] = useState<ProformaRequest | null>(null);
  const [bankTab, setBankTab] = useState<'iban' | 'online'>('iban');

  // İyzico ödeme sayfasından dönüş: ?odeme=basarili|basarisiz|hata&ref=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get('odeme');
    if (!result) return;
    const ref = params.get('ref') || '';
    window.history.replaceState(null, '', window.location.pathname);
    setBankTab('online');
    setCurrentView('bank_accounts');
    setTimeout(() => showToast(
      result === 'basarili' ? `✅ Ödemeniz alındı (${ref}). Teşekkür ederiz!`
        : result === 'basarisiz' ? `❌ Ödeme tamamlanamadı (${ref}). Kart bilgilerinizi kontrol edip tekrar deneyiniz.`
          : '❌ Ödeme sonucu doğrulanamadı. Lütfen ödeme geçmişinizi kontrol ediniz.'
    ), 300);
  }, []);

  // P.02-FR.01: memur numune kabul/red kararı verdiğinde
  const handleIntakeSaved = async (id: string, intake: NumuneKabul) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, numuneKabul: intake } : a));
    setTalepFormuApp(prev => prev && prev.id === id ? { ...prev, numuneKabul: intake } : prev);
    const app = applications.find(a => a.id === id);
    if (intake.durum === 'KABUL' && app?.status === 'BASVURU') {
      await handleAdvanceApplicationStage(id, 'KABUL_EDILDI', 'Numune kabul personeli tarafından P.02-FR.01 üzerinden kabul edildi.');
    }
    showToast(intake.durum === 'KABUL' ? 'Numune kabul edildi.' : 'Numune red edildi.');
  };

  // Numune kabul (P.02-FR.01) yapılmadan "Kabul Edildi" aşamasına geçilmez: önce talep formu açılır
  const advanceOrOpenIntake = (appId: string, nextStage: AnalysisStage, note: string) => {
    const app = applications.find(a => a.id === appId);
    if (nextStage === 'KABUL_EDILDI' && app && app.numuneKabul?.durum !== 'KABUL') { setTalepFormuApp(app); return; }
    handleAdvanceApplicationStage(appId, nextStage, note);
  };

  // P.02-FR-02: müşteri teklif-sözleşmeyi kabul ettiğinde
  const handleContractAccepted = (prf: ProformaRequest) => {
    setProformas(prev => prev.map(p => p.id === prf.id ? prf : p));
    setContractProforma(prf);
    showToast('Teklif-Sözleşme kabul edildi. Artık online ödeme yapabilirsiniz.');
  };

  // Bildirim Toast'u Gösterme
  const showToast = (msg: string) => {
    setDbToastMessage(msg);
    setTimeout(() => setDbToastMessage(null), 4500);
  };

  // Veritabanı Durumunu ve Verileri Yükle
  // Veritabanından katalog, proforma ve başvuruları çeker. accountVersion: hesap değişirse eski cevaplar yok sayılır.
  const syncWithDatabase = async () => {
    const version = accountVersion.current;
    const status = await checkDatabaseConnection();
    if (version !== accountVersion.current) return;
    setDbStatus(status);

    if (status.isConnected) {
      try {
        const response = await apiFetch('./api/catalog.php');
        const catalog = await response.json();
        if (version !== accountVersion.current) return;
        if (catalog.success) {
          setCustomCategories(catalog.data.categories);
          setCustomTests(catalog.data.tests);
        }
      } catch { showToast('Kategori kataloğu veritabanından okunamadı.'); }
      const prfResponse = await apiFetch('./api/proformas.php');
      const prfResult = await prfResponse.json();
      if (version !== accountVersion.current) return;
      if (prfResult.success) setProformas(prfResult.data);
      const dbApps = await fetchApplicationsFromDb();
      if (version !== accountVersion.current) return;
      if (dbApps !== null) {
        setApplications(dbApps);

      }
    }
  };

  useEffect(() => {
    sessionRequest().then(user => { setSessionUser(user); setCurrentRole(user?.role || 'customer'); })
      .catch(() => setIsAuthModalOpen(true)).finally(() => setSessionLoading(false));
  }, []);
  useEffect(() => {
    if (!sessionUser) return;
    syncWithDatabase().catch(e => showToast(String(e)));
    const timer = setInterval(() => {
      sessionRequest().then(user => {
        if (!user) { resetAccount(); setSessionUser(null); }
        else if (user.accountRole !== sessionUser.accountRole || user.role !== sessionUser.role) {
          resetAccount(); setSessionUser(user); setCurrentRole(user.role);
        }
      }).catch(() => {});
    }, 15000);
    return () => clearInterval(timer);
  }, [sessionUser?.id, sessionUser?.role, sessionUser?.accountRole]);

  const resetAccount = () => {
    accountVersion.current += 1;
    setApplications([]); setProformas([]); setFiles([]); setFeedbackList([]);
    setSelectedAppForDetail(null); setSelectedAppForReport(null); setSelectedProformaForDoc(null);
    setIsOfficerModalOpen(false); setIsDbModalOpen(false); setCurrentView('dashboard');
    setSearchTerm(''); setCurrentRole('customer');
  };

  // Navigation Handler
  // Sayfa değiştirme: yetkisi olmayan kullanıcı memur/admin sayfalarına geçemez
  const handleNavigate = (view: string, subCategory?: CategoryKey) => {
    if (view === 'user_admin' && (sessionUser?.accountRole !== 'admin' || currentRole !== 'officer')) return;
    if (['category_admin', 'officer_approval'].includes(view) && currentRole !== 'officer') return;
    setCurrentView(view);
    if (subCategory) {
      setSelectedCategory(subCategory);
    }
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleRole = async () => {
    // Görünüm değiştirme yalnızca admin içindir; müşteri ve memur için rol yazısı sadece etikettir
    if (sessionUser?.accountRole !== 'admin') return;
    try {
      const user = await sessionRequest({action: 'role', role: currentRole === 'officer' ? 'customer' : 'officer'});
      resetAccount(); setSessionUser(user); setCurrentRole(user?.role || 'customer');
    } catch(e) { showToast(String(e)); }
  };
  const handleLogin = (user: SessionUser) => {
    resetAccount(); setSessionUser(user); setCurrentRole(user.role); setIsAuthModalOpen(false);
  };
  const handleLogout = async () => {
    try { await sessionRequest({action:'logout'}); resetAccount(); setSessionUser(null); setIsAuthModalOpen(true); }
    catch(e) { showToast(String(e)); }
  };

  // Yeni Analiz Başvurusu Ekleme (Doğrudan MySQL INSERT)
  const handleSubmitApplication = async (appData: Omit<AnalysisApplication, 'id' | 'applicationNo' | 'createdAt' | 'status' | 'currentStageHistory'>) => {
    const result = await saveApplicationToDb(appData);
    if (!result.success) { showToast(`Başvuru kaydedilemedi: ${result.error || 'Bağlantıyı kontrol ediniz.'}`); return false; }
    showToast(`Başvurunuz kaydedildi: ${result.appNo}`);
    await syncWithDatabase(); handleNavigate('analyses'); return true;
  };

  const handleSubmitProforma = async (data: Omit<ProformaRequest, 'id' | 'proformaNo' | 'createdAt' | 'status'>): Promise<string | null> => {
    try {
      const res = await apiFetch('./api/proformas.php', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create',data})});
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      await syncWithDatabase(); return result.data.proformaNo;
    } catch(e) {showToast(String(e));return null;}
  };
  const updateProforma = async (id: string, status: string, note: string) => {
    try {
      const res = await apiFetch('./api/proformas.php', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'status',id,status,note})});
      const result = await res.json(); if (!result.success) throw new Error(result.error);
      await syncWithDatabase();
    } catch(e) {showToast(String(e));}
  };
  // Memurun proforma onayı / reddi
  const handleApproveProforma = (id: string, note: string) => updateProforma(id,'ONAYLANDI',note);
  const handleRejectProforma = (id: string, note: string) => updateProforma(id,'REDDEDILDI',note);

  // Analiz Süreç Aşamasını İlerletme (4 Aşama)
  // Analiz aşamasını ilerletir ve veritabanına kaydeder (Başvuru → Kabul → Test → Tamamlandı)
  const handleAdvanceApplicationStage = async (appId: string, nextStage: AnalysisStage, note: string) => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    
    const saved = await updateApplicationStatusInDb(appId, nextStage, note);
    if (!saved) { showToast('Durum güncellenemedi.'); return; }
    showToast('Analiz durumu kaydedildi.');

    setApplications(applications.map(app => {
      if (app.id === appId) {
        const updatedHistory = app.currentStageHistory.map(h => {
          if (h.stage === nextStage) {
            return { ...h, date: now, note, completed: true };
          }
          return h;
        });
        return {
          ...app,
          status: nextStage,
          currentStageHistory: updatedHistory,
          reportUrl: nextStage === 'TAMAMLANDI' ? `/reports/${app.applicationNo}.pdf` : app.reportUrl
        };
      }
      return app;
    }));
  };

  // Onaylanmış Proformayı Doğrudan Analize Dönüştürme
  const handleConvertProformaToApplication = async (prf: ProformaRequest) => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newApps: AnalysisApplication[] = prf.items.map((item, idx) => ({
      id: `app-conv-${Date.now()}-${idx}`,
      applicationNo: 'ANL-2026-0' + Math.floor(500 + Math.random() * 499),
      createdAt: now,
      category: allTests.find(t => t.id === item.testId)?.category ?? 'kimyasal',
      testId: item.testId,
      testName: item.testName,
      device: item.device,
      customerName: prf.customerName,
      customerEmail: prf.customerEmail,
      projectType: item.projectType,
      projectCode: item.projectCode,
      sampleCount: item.quantity,
      sampleCodes: `SMP-PRF-${idx + 1}-A, SMP-PRF-${idx + 1}-B`,
      sampleState: 'Sıvı / Katı',
      storageCondition: '+4°C Soğukta Saklama',
      hazardInfo: ['Zararsız'],
      returnSamples: false,
      status: 'KABUL_EDILDI',
      currentStageHistory: [
        { stage: 'BASVURU', date: now, note: `Proforma ${prf.proformaNo} üzerinden otomatik aktarıldı.`, completed: true },
        { stage: 'KABUL_EDILDI', date: now, note: 'Ödeme ve bütçe onaylandı, numuneler kabul edildi.', completed: true },
        { stage: 'TEST_ASAMASINDA', date: '', note: 'Beklemede', completed: false },
        { stage: 'TAMAMLANDI', date: '', note: 'Beklemede', completed: false }
      ],
      totalPrice: item.netPrice,
      proformaId: prf.id
    }));

    for (const app of newApps) {
      const result = await saveApplicationToDb(app);
      if (!result.success) { showToast(result.error || 'Analize dönüştürülemedi.'); return; }
    }
    await syncWithDatabase();
    handleNavigate('analyses');
  };

  // Dosya Yükleme & Silme
  const handleUploadFile = (fileData: Omit<UploadedFile, 'id' | 'uploadedAt'>) => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newFile: UploadedFile = {
      ...fileData,
      id: 'f-' + Date.now(),
      uploadedAt: now
    };
    setFiles([newFile, ...files]);
  };

  const handleDeleteFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  // Geri Bildirim Ekleme
  const handleSubmitFeedback = (content: string, type: 'İstek' | 'Şikayet' | 'Geri Bildirim') => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newMsg: FeedbackMessage = {
      id: 'fb-' + Date.now(),
      createdAt: now,
      customerName: 'Araştırmacı',
      type,
      content,
      status: 'İletildi'
    };
    setFeedbackList([newMsg, ...feedbackList]);
  };

  // Sunum Modu: 1 Tıkla Örnek Veri Yükleme ve Sıfırlama
  const handleLoadDemoData = async () => {
    if (dbStatus.isConnected) {
      const ok = await seedDemoDataInDb();
      if (ok) {
        showToast('🎓 Sunum verileri MySQL ubatam_db veritabanına başarıyla yüklendi!');
        await syncWithDatabase();
      }
    } else {
      setApplications(SAMPLE_APPLICATIONS);
      showToast('🎓 Örnek sunum verileri yüklendi (Yerel mod).');
    }
    setProformas(SAMPLE_PROFORMAS);
    setFiles(SAMPLE_FILES);
  };

  const handleClearData = async () => {
    if (dbStatus.isConnected) {
      const ok = await clearDataInDb();
      if (ok) {
        showToast('🧹 Veritabanı sıfırlandı (TRUNCATE). Sistem teslimat için boşaltıldı.');
        await syncWithDatabase();
      }
    } else {
      showToast('🧹 Sistem teslimat için tertemiz boşaltıldı.');
    }
    setApplications([]);
    setProformas([]);
    setFiles([]);
    localStorage.removeItem('ubatam_apps');
  };

  const hasData = applications.length > 0 || proformas.length > 0 || files.length > 0;
  const pendingApprovalsCount = proformas.filter(p => p.status === 'ONAY_BEKLIYOR').length;

  if (sessionLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-100 text-teal-800">UBATAM yükleniyor…</div>;
  if (!sessionUser) return <AuthModal isOpen onLogin={handleLogin} onClose={() => {}} />;

  return (
    <div className="min-h-screen h-screen w-full overflow-hidden bg-[#f1f5f9] flex flex-col text-slate-800">
      
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        userName={sessionUser.name}
        accountRole={sessionUser.accountRole}
        onToggleRole={handleToggleRole}
        pendingApprovalsCount={pendingApprovalsCount}
        onLogout={handleLogout}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onNavigate={handleNavigate}
        onLoadDemoData={handleLoadDemoData}
        onClearData={handleClearData}
        hasData={hasData}
        onOpenDbSettings={currentRole === 'officer' ? () => setIsDbModalOpen(true) : undefined}
      />

      {/* Main Container - Tam Ekranı Dolduran Akıcı Responsive Dashboard */}
      <div className="flex-1 min-h-0 flex w-full overflow-hidden relative">
        
        {/* Sol Menü (Sidebar) - Ekranın En Soluna Kenetli, Sabit Kalan Menü */}
        <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 md:static md:translate-x-0 shrink-0 h-full ${
          isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}>
          <Sidebar
            canManageUsers={sessionUser.accountRole === 'admin' && currentRole === 'officer'}
            categories={categories}
            currentView={currentView}
            onNavigate={handleNavigate}
            selectedCategory={selectedCategory}
            currentRole={currentRole}
            pendingApprovalsCount={pendingApprovalsCount}
            totalAnalysesCount={applications.length}
            approvedProformasCount={proformas.filter(p => p.status === 'ONAYLANDI').length}
            onTopUpClick={() => handleNavigate('bank_accounts')}
            onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
          />
        </div>

        {/* Backdrop for mobile menu */}
        {isMobileMenuOpen && (
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-xs"
          />
        )}

        {/* Sağ İçerik Alanı - Tamamen Sayfayı Kaplayan ve Kendi İçinde Bağımsız Kayan Alan */}
        <main className="flex-1 w-full min-w-0 min-h-0 h-full overflow-y-auto p-3 sm:p-5 lg:p-6 xl:p-8">
          <div className="w-full space-y-6">
          
          {/* 1. Ana Sayfa */}
          {currentView === 'dashboard' && (
            <DashboardView
              categories={categories}
              applications={applications}
              proformas={proformas}
              onNavigate={handleNavigate}
              onOpenAnalysisDetail={(app) => setSelectedAppForDetail(app)}
              onOpenReportModal={(app) => setSelectedAppForReport(app)}
              onOpenProformaModal={(prf) => setSelectedProformaForDoc(prf)}
            />
          )}

          {/* 2. Yeni Test / Analiz Başvurusu (Sub-tabs: Tekstil, Kimyasal, Su/Atıksu, Deri) */}
          {currentView === 'new_test' && (
            <NewApplicationView
              tests={allTests}
              categoryList={categories}
              activeCategory={selectedCategory}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              onSubmitApplication={handleSubmitApplication}
              onNavigateToProforma={() => handleNavigate('proforma_request')}
            />
          )}

          {/* 3. Proforma Talebi (Çoklu Cihaz, 11 Deney İskonto, Memur Onayı) */}
          {currentView === 'proforma_request' && (
            <ProformaRequestView
              tests={allTests}
              onSubmitProforma={handleSubmitProforma}
              onNavigateToApproved={() => handleNavigate('approved_proformas')}
              onNavigateToOfficer={() => setIsOfficerModalOpen(true)}
            />
          )}

          {/* 4. Onaylanmış Proformalar */}
          {currentView === 'approved_proformas' && (
            <ApprovedProformasView
              proformas={proformas}
              onOpenDocument={(prf) => setSelectedProformaForDoc(prf)}
              onConvertApplication={handleConvertProformaToApplication}
              onOpenContract={(prf) => setContractProforma(prf)}
              onNavigateToRequest={() => handleNavigate('proforma_request')}
            />
          )}

          {/* 5. Analizlerim (4 Aşamalı Süreç Takibi) */}
          {currentView === 'analyses' && (
            <MyAnalysesView
              applications={applications}
              categories={categories}
              currentRole={currentRole}
              onOpenReportModal={(app) => setSelectedAppForReport(app)}
              onOpenDetailModal={(app) => setSelectedAppForDetail(app)}
              onAdvanceStage={advanceOrOpenIntake}
              onNavigateToNewTest={() => handleNavigate('new_test', 'tekstil')}
            />
          )}

          {/* 5b. Analiz İstatistikleri (yıllık toplam, kategoriye göre liste ve grafikler) */}
          {currentView === 'statistics' && (
            <StatisticsView
              applications={applications}
              categories={categories}
              tests={allTests}
              onOpenAnalysisDetail={(app) => setSelectedAppForDetail(app)}
            />
          )}

          {currentView === 'user_admin' && sessionUser.accountRole === 'admin' && currentRole === 'officer' && <UserManagementView />}

          {/* Kategori / Deney Yönetimi (memur) */}
          {currentView === 'category_admin' && currentRole === 'officer' && (
            <CategoryManagementView
              categories={categories}
              tests={allTests}
              customTests={customTests}
              applications={applications}
              onAddCategory={handleAddCategory}
              onRemoveCategory={handleRemoveCategory}
              onAddTest={handleAddTest}
              onRemoveTest={handleRemoveTest}
            />
          )}

          {/* 6. Analiz Fiyat Listesi */}
          {currentView === 'prices' && (
            <PriceListView
              tests={allTests}
              categories={categories}
              onNavigateToNewTest={(cat) => handleNavigate('new_test', cat)}
              onNavigateToProforma={() => handleNavigate('proforma_request')}
            />
          )}

          {/* 7. Banka Hesap Bilgilerimiz */}
          {currentView === 'bank_accounts' && (
            <BankAccountsView
              onNavigateToUpload={() => handleNavigate('file_upload')}
              proformas={proformas}
              applications={applications}
              isOfficer={currentRole === 'officer'}
              initialTab={bankTab}
            />
          )}

          {/* 8. Dosya Yükleme */}
          {currentView === 'file_upload' && (
            <FileUploadView
              files={files}
              onUploadFile={handleUploadFile}
              onDeleteFile={handleDeleteFile}
            />
          )}

          {/* 9. İstek / Şikayet / Geri bildirim */}
          {currentView === 'feedback' && (
            <div className="space-y-6">
              <SatisfactionSurveyView
                isOfficer={currentRole === 'officer'}
                defaultName={sessionUser?.name || ''}
                defaultEmail={sessionUser?.email || ''}
              />
              <FeedbackView
                feedbackList={feedbackList}
                onSubmitFeedback={handleSubmitFeedback}
              />
            </div>
          )}

          {/* 10. Memur Onay Paneli Doğrudan Sayfa Olarak */}
          {currentView === 'officer_approval' && currentRole === 'officer' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Laboratuvar Memuru Onay Havuzu</h2>
                  <p className="text-xs text-slate-500">Gelen proformaları onaylayıp müşteriye gönderebilirsiniz.</p>
                </div>
                <button
                  onClick={() => setIsOfficerModalOpen(true)}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-lg text-xs"
                >
                  Modal Görünümünü Aç
                </button>
              </div>
              <OfficerApprovalModal
                isOpen={true}
                onClose={() => handleNavigate('dashboard')}
                pendingProformas={proformas.filter(p => p.status === 'ONAY_BEKLIYOR')}
                onApproveProforma={handleApproveProforma}
                onRejectProforma={handleRejectProforma}
                applications={applications}
                onAdvanceApplicationStage={handleAdvanceApplicationStage}
                onOpenTalepFormu={(app) => setTalepFormuApp(app)}
              />
            </div>
          )}

          </div>
        </main>
      </div>

      {/* ========================================================= */}
      {/* GLOBAL MODALLAR                                           */}
      {/* ========================================================= */}

      {/* Giriş / Kayıt Ol Ekranı (Page 1) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        allowClose
        onLogin={handleLogin}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Memur Onay Modalı */}
      <OfficerApprovalModal
        isOpen={isOfficerModalOpen}
        onClose={() => setIsOfficerModalOpen(false)}
        pendingProformas={proformas.filter(p => p.status === 'ONAY_BEKLIYOR')}
        onApproveProforma={handleApproveProforma}
        onRejectProforma={handleRejectProforma}
        applications={applications}
        onAdvanceApplicationStage={handleAdvanceApplicationStage}
        onOpenTalepFormu={(app) => { setIsOfficerModalOpen(false); setTalepFormuApp(app); }}
      />

      {/* Resmi Proforma Fatura Belgesi Modalı (Yazdırılabilir) */}
      <ProformaDocumentModal
        proforma={selectedProformaForDoc}
        onClose={() => setSelectedProformaForDoc(null)}
      />

      {/* Akredite Laboratuvar Test Sonuç Raporu Modalı */}
      <ReportDocumentModal
        application={selectedAppForReport}
        onClose={() => setSelectedAppForReport(null)}
      />

      {/* Analiz Süreç Detay Modalı (4 Aşamalı Stepper Geçmişi) */}
      <AnalysisDetailModal
        application={selectedAppForDetail}
        onClose={() => setSelectedAppForDetail(null)}
        onOpenReport={(app) => setSelectedAppForReport(app)}
        onOpenTalepFormu={(app) => setTalepFormuApp(app)}
      />

      {/* P.02-FR.01 Analiz Talep Formu + numune kabul/red */}
      {talepFormuApp && <Suspense fallback={null}><TalepFormuModal
        application={talepFormuApp}
        canDecide={currentRole === 'officer'}
        isAdmin={sessionUser?.accountRole === 'admin'}
        onClose={() => setTalepFormuApp(null)}
        onIntakeSaved={handleIntakeSaved}
      /></Suspense>}

      {/* P.02-FR-02 Teklif-Sözleşme Formu + müşteri dijital kabulü */}
      {contractProforma && <Suspense fallback={null}><TeklifSozlesmeModal
        proforma={contractProforma}
        tests={allTests}
        isCustomer={currentRole === 'customer'}
        onClose={() => setContractProforma(null)}
        onAccepted={handleContractAccepted}
      /></Suspense>}

      {/* Veritabanı ve XAMPP SQL Bilgi Modalı */}
      {isDbModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="p-5 bg-[#005a60] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center text-teal-200">
                  <Database className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">XAMPP MySQL Veritabanı Ayarları</h3>
                  <p className="text-xs text-teal-200">Uşak Üniversitesi UBATAM Veritabanı Yapılandırması</p>
                </div>
              </div>
              <button 
                onClick={() => setIsDbModalOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
              {/* Canlı Durum Kartı */}
              <div className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                dbStatus.isConnected ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}>
                {dbStatus.isConnected ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <h4 className="font-bold text-sm">
                    {dbStatus.isConnected ? 'MySQL Bağlantısı Başarılı!' : 'XAMPP MySQL Bağlantısı Bekleniyor'}
                  </h4>
                  <p className="text-xs leading-relaxed opacity-90">
                    {dbStatus.message}
                  </p>
                  <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-white/70 border border-current">DB: ubatam_db</span>
                    <span className="px-2 py-0.5 rounded bg-white/70 border border-current">Tablo: applications ({applications.length} Kayıt)</span>
                    <span className="px-2 py-0.5 rounded bg-white/70 border border-current">Port: 3306</span>
                  </div>
                </div>
              </div>

              {/* XAMPP Nasıl Çalıştırılır Adımları */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                <h5 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-teal-700" />
                  <span>XAMPP'te Gerçek Veritabanını Başlatma:</span>
                </h5>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 text-[11px] leading-relaxed">
                  <li><strong>XAMPP Control Panel</strong> uygulamasını açın.</li>
                  <li><strong>Apache</strong> ve <strong>MySQL</strong> servislerinin yanındaki <strong>Start</strong> butonuna basın.</li>
                  <li>Tarayıcıda <code>http://localhost/phpmyadmin/</code> adresine girin.</li>
                  <li>Sol menüde <code>ubatam_db</code> veritabanını ve <code>applications</code> tablosunu görebilirsiniz. (Projeye dahil edilen <code>ubatam_db.sql</code> dosyası tek tıkla içe aktarılabilir).</li>
                  <li>Siteden yapılan tüm başvuru, onay ve red işlemleri anında MySQL'e işlenir.</li>
                </ol>
              </div>

              {/* Veritabanı Yapılandırma Bilgileri */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Ayar Parametresi</th>
                      <th className="p-2.5">Varsayılan XAMPP Değeri</th>
                      <th className="p-2.5">Açıklama</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[10px]">
                    <tr>
                      <td className="p-2.5 text-slate-900 font-sans font-medium">DB_HOST</td>
                      <td className="p-2.5 text-teal-700">127.0.0.1 / localhost</td>
                      <td className="p-2.5 text-slate-500 font-sans">MySQL sunucu adresi</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-slate-900 font-sans font-medium">DB_NAME</td>
                      <td className="p-2.5 text-teal-700">ubatam_db</td>
                      <td className="p-2.5 text-slate-500 font-sans">Otomatik oluşturulan veritabanı</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-slate-900 font-sans font-medium">DB_USER</td>
                      <td className="p-2.5 text-teal-700">root</td>
                      <td className="p-2.5 text-slate-500 font-sans">XAMPP varsayılan kullanıcı</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-slate-900 font-sans font-medium">DB_PASS</td>
                      <td className="p-2.5 text-teal-700">(Boş / "")</td>
                      <td className="p-2.5 text-slate-500 font-sans">Varsayılan şifre yok</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    syncWithDatabase().catch(e => showToast(String(e)));
                    showToast('Veritabanı durumu kontrol ediliyor...');
                  }}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Bağlantıyı Yeniden Dene</span>
                </button>
                <button
                  onClick={() => setIsDbModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-semibold transition-colors"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Veritabanı İşlem Toast Bildirimi */}
      {dbToastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-950 text-white px-4 py-3 rounded-xl shadow-2xl border border-teal-500/40 flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-200 max-w-md text-xs">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping shrink-0"></div>
          <span className="flex-1 font-medium">{dbToastMessage}</span>
          <button 
            onClick={() => setDbToastMessage(null)}
            className="text-slate-400 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

    </div>
  );
}
