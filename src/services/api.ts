/**
 * API SERVİSİ — PHP API dosyalarıyla (api/*.php) konuşan fonksiyonlar.
 * Başvuru, numune kabul, sözleşme, anket ve İyzico ödeme istekleri buradan gönderilir.
 */
import { apiFetch } from './auth';
import { AnalysisApplication, AnalysisStage, CategoryKey } from '../types';

export interface DatabaseStatus {
  isConnected: boolean;
  database: string;
  server: string;
  applicationCount: number;
  message: string;
}

// Otomatik API URL belirleme (hem root hem alt dizin /ubatam/ uyumlu)
const getApiBaseUrl = (): string => {
  if (typeof window === 'undefined') return '/api';
  // Eğer alt klasördeyse (örneğin /ubatam/) göreceli api/ yolunu kullan
  return './api/applications.php';
};

/**
 * XAMPP MySQL Veritabanı Bağlantı Durumunu Kontrol Eder
 */
export async function checkDatabaseConnection(): Promise<DatabaseStatus> {
  try {
    const url = `${getApiBaseUrl()}?action=test_db`;
    const res = await apiFetch(url, { method: 'GET', credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.success) {
      return {
        isConnected: true,
        database: data.database || 'ubatam_db',
        server: data.server || 'XAMPP MySQL / localhost:3306',
        applicationCount: data.application_count || 0,
        message: data.message || 'MySQL Bağlantısı Başarılı'
      };
    }
    return {
      isConnected: false,
      database: 'ubatam_db',
      server: 'localhost:3306',
      applicationCount: 0,
      message: data.error || 'Veritabanı yanıt vermedi'
    };
  } catch {
    return {
      isConnected: false,
      database: 'ubatam_db',
      server: 'Çevrimdışı / Yerel Mod',
      applicationCount: 0,
      message: 'XAMPP MySQL henüz aktif değil. (Yerel depolama aktif)'
    };
  }
}

/**
 * MySQL Veritabanından Başvuruları Çeker
 */
export async function fetchApplicationsFromDb(status?: string, search?: string): Promise<AnalysisApplication[] | null> {
  try {
    const params = new URLSearchParams();
    if (status && status !== 'TUMU') params.append('status', status);
    if (search) params.append('search', search);

    const url = `${getApiBaseUrl()}?${params.toString()}`;
    const res = await apiFetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return null;

    // MySQL sütunlarını React AnalysisApplication tipine uyarla
    return json.data.map((r: any): AnalysisApplication => ({
      id: r.id || 'app-' + Math.random(),
      applicationNo: r.applicationNo || r.application_no || 'ANL-2026-000',
      createdAt: r.createdAt || r.created_at || new Date().toISOString().substring(0, 16),
      category: (r.category as CategoryKey) || '',
      testId: r.testId || r.test_id || 't1',
      testName: r.testName || r.test_name || 'Laboratuvar Analizi',
      solvents: r.formData?.solvents,
      proformaId: r.formData?.proformaId,
      talepFormu: r.formData?.talepFormu,
      numuneKabul: r.formData?.numuneKabul,
      musteriImza: r.formData?.musteriImza,
      device: r.device || 'UBATAM Cihazı',
      customerName: r.customerName || r.customer_name || 'Araştırmacı',
      customerEmail: r.customerEmail || r.customer_email || 'info@usak.edu.tr',
      projectType: r.formData?.projectType || r.projectType || r.billingType || r.billing_type || 'BAP',
      projectCode: r.formData?.projectCode ?? undefined,
      sampleCount: Number(r.sampleCount || r.sample_count || 1),
      sampleCodes: r.formData?.sampleCodes ?? '',
      sampleState: r.sampleState || r.sample_state || 'KATI',
      storageCondition: r.storageCondition || r.sampleStorage || r.sample_storage || 'Oda Sıcaklığı',
      hazardInfo: Array.isArray(r.hazardInfo) ? r.hazardInfo : (r.formData?.hazardInfo || [r.sampleHazard || r.sample_hazard || 'Zararsız']),
      returnSamples: Boolean(r.formData?.returnSamples ?? r.returnSamples ?? Number(r.sample_return || 0)),
      customNotes: r.formData?.customNotes ?? undefined,
      status: mapStatusToStage(r.status),
      currentStageHistory: [
        {
          stage: 'BASVURU',
          date: r.createdAt || 'Bugün',
          note: 'UBATAM üzerinden başvuru kaydedildi.',
          completed: true
        },
        {
          stage: 'KABUL_EDILDI',
          date: r.status === 'KABUL_EDILDI' || r.status === 'ANALIZDE' || r.status === 'TAMAMLANDI' ? r.createdAt : '',
          note: 'Numune kabul ve onay birimi.',
          completed: r.status === 'KABUL_EDILDI' || r.status === 'ANALIZDE' || r.status === 'TAMAMLANDI'
        },
        {
          stage: 'TEST_ASAMASINDA',
          date: r.status === 'ANALIZDE' || r.status === 'TAMAMLANDI' ? r.createdAt : '',
          note: 'Laboratuvar cihaz analizi süreci.',
          completed: r.status === 'ANALIZDE' || r.status === 'TAMAMLANDI'
        },
        {
          stage: 'TAMAMLANDI',
          date: r.status === 'TAMAMLANDI' ? r.createdAt : '',
          note: 'Mühürlü sonuç raporu hazırlandı.',
          completed: r.status === 'TAMAMLANDI'
        }
      ],
      totalPrice: Number(r.totalPrice || r.total_price || 0),
      reportUrl: r.status === 'TAMAMLANDI' ? `/reports/${r.applicationNo || 'UBATAM'}.pdf` : undefined
    }));
  } catch {
    return null;
  }
}

function mapStatusToStage(statusStr: string): AnalysisStage {
  if (statusStr === 'ANALIZDE' || statusStr === 'TEST_ASAMASINDA') return 'TEST_ASAMASINDA';
  if (statusStr === 'TAMAMLANDI') return 'TAMAMLANDI';
  if (statusStr === 'KABUL_EDILDI' || statusStr === 'ONAYLANDI') return 'KABUL_EDILDI';
  return 'BASVURU';
}

/**
 * Yeni Analiz Başvurusunu MySQL Veritabanına INSERT Eder
 */
export async function saveApplicationToDb(app: Omit<AnalysisApplication, 'id' | 'applicationNo' | 'createdAt' | 'status' | 'currentStageHistory'>): Promise<{ success: boolean; id?: string; appNo?: string; error?: string }> {
  try {
    const payload = {
      action: 'create',
      category: app.category,
      formData: app,
      testId: app.testId,
      testName: app.testName,
      device: app.device,
      sampleCount: app.sampleCount,
      sampleState: app.sampleState,
      sampleStorage: app.storageCondition,
      sampleHazard: Array.isArray(app.hazardInfo) ? app.hazardInfo.join(', ') : 'Zararsız',
      customerName: app.customerName,
      customerEmail: app.customerEmail,
      customerPhone: app.talepFormu?.musteri.telefon || '',
      customerTc: app.talepFormu?.fatura.tcKimlik || '',
      customerOrg: app.talepFormu?.musteri.ad || 'Uşak Üniversitesi',
      billingType: app.talepFormu?.fatura.tur || 'BIREYSEL',
      billingAddress: app.talepFormu?.fatura.adres || app.talepFormu?.musteri.adres || 'Uşak Üniversitesi Kampüsü',
      discountType: 'USAK_UNI',
      discountRate: 0.40,
      grossPrice: app.totalPrice,
      netPrice: app.totalPrice,
      vatPrice: app.totalPrice * 0.20,
      totalPrice: app.totalPrice * 1.20
    };

    const res = await apiFetch(getApiBaseUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      return { success: true, id: data.id, appNo: data.applicationNo || data.application_no };
    }
    return { success: false, error: data.error };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Başvuru Durumunu MySQL'de Günceller (Memur Onayı / Reddetme)
 */
export async function updateApplicationStatusInDb(id: string, stage: AnalysisStage, note: string): Promise<boolean> {
  try {
    let dbStatus = 'ONAY_BEKLIYOR';
    let statusText = 'Başvuru Yapıldı';
    if (stage === 'KABUL_EDILDI') {
      dbStatus = 'KABUL_EDILDI';
      statusText = 'Numuneler Kabul Edildi';
    } else if (stage === 'TEST_ASAMASINDA') {
      dbStatus = 'ANALIZDE';
      statusText = 'Cihazda Analiz Ediliyor';
    } else if (stage === 'TAMAMLANDI') {
      dbStatus = 'TAMAMLANDI';
      statusText = 'Rapor Hazır (Tamamlandı)';
    }

    const res = await apiFetch(getApiBaseUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_status',
        id,
        status: dbStatus,
        statusText,
        note
      })
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}

/**
 * Sunum Modu: MySQL Veritabanına Örnek Verileri Yükler
 */
export async function seedDemoDataInDb(): Promise<boolean> {
  try {
    const res = await apiFetch(getApiBaseUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'seed_demo' })
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}

/**
 * Teslimat Modu: MySQL Veritabanını Tertemiz Sıfırlar
 */
export async function clearDataInDb(): Promise<boolean> {
  try {
    const res = await apiFetch(getApiBaseUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'clear' })
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}


/** P.02-FR.01 Numune kabul / red (memur) */
export async function saveSampleIntake(id: string, decision: 'KABUL' | 'RED', reason: string, approvedParams: string[]): Promise<{ success: boolean; error?: string; numuneKabul?: any }> {
  try {
    const res = await apiFetch(getApiBaseUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'intake', id, decision, reason, approvedParams })
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

async function postJson(url: string, body: unknown): Promise<any> {
  try {
    const res = await apiFetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err?.message || 'Bağlantı kurulamadı.' };
  }
}

async function getJson(url: string): Promise<any> {
  try {
    const res = await apiFetch(url);
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err?.message || 'Bağlantı kurulamadı.' };
  }
}

/** P.02-FR-02 Teklif-Sözleşme dijital kabulü */
export const acceptContract = (id: string, signerName: string, signerTitle: string) =>
  postJson('./api/proformas.php', { action: 'accept_contract', id, signerName, signerTitle, accepted: true });

/** P.04-FR.01 Müşteri memnuniyeti anketleri */
export const fetchSurveys = () => getJson('./api/surveys.php');
export const submitSurvey = (survey: Record<string, unknown>) => postJson('./api/surveys.php', { action: 'create', ...survey });
export const saveSurveyLab = (id: number, dfOpened: boolean, dfNo: string) => postJson('./api/surveys.php', { action: 'lab', id, dfOpened, dfNo });

/** İyzico online ödeme */
export const fetchPayments = () => getJson('./api/payments.php');
export const startIyzicoPayment = (targetType: 'PROFORMA' | 'ANALIZ', targetId: string) =>
  postJson('./api/payments.php', { action: 'init', targetType, targetId });

/** İmza resmi (PNG/JPG): yükle, oku, sil */
export const fetchSignature = () => getJson('./api/signature.php');
export const uploadSignature = (image: string) => postJson('./api/signature.php', { action: 'upload', image });
export const deleteSignature = () => postJson('./api/signature.php', { action: 'delete' });
