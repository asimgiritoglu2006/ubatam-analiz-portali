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
  paidAt: string;
  status: 'ODENDI';
}
