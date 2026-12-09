/**
 * VERİ TİPLERİ — Uygulamada kullanılan tüm nesnelerin (başvuru, proforma, anket, ödeme vb.) TypeScript tanımları.
 * Veritabanından gelen JSON bu tiplere göre okunur; yanlış alan kullanımı derleme sırasında yakalanır.
 */
export type Role = 'customer' | 'officer';

// Kategori anahtarı artık sabit değil: varsayılan 4 kategoriye ek olarak yeni kategoriler eklenebilir
export type CategoryKey = string;

export interface Category {
  id: CategoryKey;
  label: string;
  desc?: string;
  custom?: boolean; // Kullanıcının (memurun) sonradan eklediği kategori
}

export interface CategoryInfo {
  id: CategoryKey;
  name: string;
  description: string;
  iconName: string;
}

export interface LabTest {
  id: string;
  code: string;
  name: string;
  category: CategoryKey;
  device: string;
  unit: string; // Adet, Numune, Saat, vb.
  price: number; // TL
  discountEligible: boolean; // 11 deneyden biri mi?
  duration: string; // e.g. "3-5 İş Günü"
  standard?: string; // ISO 17025, TS EN, vb.
  description: string;
}

export interface ProformaItem {
  id: string;
  testId: string;
  testName: string;
  device: string;
  projectType: 'BAP' | 'TÜBİTAK' | 'SANAYİ' | 'BİREYSEL' | 'ÜNİVERSİTE_DIŞI';
  projectCode?: string;
  unitType: string;
  quantity: number;
  unitPrice: number;
  discountRate: number; // e.g. 0.10 or 0.20 for eligible 11 tests
  discountAmount: number;
  netPrice: number;
  customNote?: string;
}

export type ProformaStatus = 'ONAY_BEKLIYOR' | 'ONAYLANDI' | 'REDDEDILDI';

export interface ProformaRequest {
  id: string;
  proformaNo: string;
  createdAt: string;
  status: ProformaStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  institution: string;
  projectType: string;
  items: ProformaItem[];
  subtotal: number;
  totalDiscount: number;
  taxAmount: number; // %20 KDV
  grandTotal: number;
  officerNote?: string;
  approvedAt?: string;
  approvedBy?: string;
  /** P.02-FR-02 Teklif-Sözleşme formunun müşteri tarafından dijital kabulü */
  sozlesmeKabul?: { ad: string; gorev?: string; tarih: string; imza?: string | null };
  /** Proformayı onaylayan memurun imza resmi */
  approvedSignature?: string | null;
}

export type AnalysisStage = 'BASVURU' | 'KABUL_EDILDI' | 'TEST_ASAMASINDA' | 'TAMAMLANDI';

export interface AnalysisStageHistory {
  stage: AnalysisStage;
  date: string;
  note: string;
  completed: boolean;
}

export interface AnalysisApplication {
  id: string;
  applicationNo: string;
  createdAt: string;
  category: CategoryKey;
  testId: string;
  testName: string;
  device: string;
  customerName: string;
  customerEmail: string;
  projectType: string;
  projectCode?: string;
  sampleCount: number;
  sampleCodes: string;
  sampleState: string; // Katı, Sıvı, Toz, Jel
  storageCondition: string; // +4°C, -20°C, Oda Sıcaklığı
  hazardInfo: string[]; // Yanıcı, Zehirli vb.
  solvents?: string;
  returnSamples: boolean; // İade edilsin mi?
  customNotes?: string;
  status: AnalysisStage;
  currentStageHistory: AnalysisStageHistory[];
  totalPrice: number;
  reportUrl?: string;
  proformaId?: string;
  /** P.02-FR.01 Analiz Talep Formu alanları */
  talepFormu?: TalepFormu;
  /** P.02-FR.01 Numune kabul / red bölümü (memur doldurur) */
  numuneKabul?: NumuneKabul;
  /** Başvuru anında müşterinin yüklü imza resmi */
  musteriImza?: string | null;
}

export type Kapsam = 'CEVRE' | 'AKREDITE' | 'AKREDITE_DEGIL';

export interface TalepFormu {
  musteri: { ad: string; adres: string; telefon: string; yetkili: string };
  fatura: { tur: 'BIREYSEL' | 'KURUMSAL'; kisiAdi: string; tcKimlik: string; vergiDairesi: string; vergiNo: string; adres: string };
  numune: { cinsi: string; alindigiYer: string; ambalaj: string; miktar: string; teslimSekli: string };
  parametreler: { parametre: string; metot: string; kapsam: Kapsam }[];
  aciklama: string;
  olcumBelirsizligi: boolean;
  uygunlukBeyani: boolean;
}

export interface NumuneKabul {
  durum: 'KABUL' | 'RED';
  aciklama: string;
  onayliParametreler: string[];
  personel: string;
  tarih: string;
  /** Numune kabul personelinin imza resmi */
  imza?: string | null;
}

export type SurveyScore = 'COK_IYI' | 'IYI' | 'ORTA' | 'KOTU' | 'COK_KOTU';

export interface SatisfactionSurvey {
  id: number;
  createdAt: string;
  customerName: string;
  address: string;
  phone: string;
  fax: string;
  email: string;
  relatedNo: string;
  answers: SurveyScore[];
  comments: string;
  lab: { dfOpened: boolean; dfNo: string; qualityManager: string; date: string } | null;
}

export interface FeedbackMessage {
  id: string;
  createdAt: string;
  customerName: string;
  type: 'İstek' | 'Şikayet' | 'Geri Bildirim';
  content: string;
  status: 'İletildi' | 'İnceleniyor' | 'Cevaplandı';
  reply?: string;
}

export interface UploadedFile {
  id: string;
  fileName: string;
  fileType: string;
  category: 'Dekont' | 'Analiz Formu' | 'SDS/MSDS' | 'Proje Belgesi' | 'Diğer';
  size: string;
  uploadedAt: string;
  relatedNo?: string;
}

export interface Payment {
  id: string;
  refNo: string;
  targetType: 'PROFORMA' | 'ANALIZ' | 'DIGER';
  targetId?: string;
  targetNo: string;
  amount: number;
  payerName: string;
  cardLast4: string; // Kart numarasının tamamı ASLA saklanmaz
  paidAt: string | null;
  createdAt?: string;
  status: 'ODENDI' | 'BEKLIYOR' | 'HATA';
  errorMessage?: string | null;
  iyzicoPaymentId?: string | null;
}
