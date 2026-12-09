/**
 * SABİT VERİLER — Varsayılan 4 kategori, laboratuvar deney kataloğu (fiyat, cihaz, standart) ve banka bilgileri.
 * Admin'in sonradan eklediği kategori/deneyler ise veritabanında (portal_catalog) tutulur.
 */
import { LabTest, AnalysisApplication, ProformaRequest, FeedbackMessage, UploadedFile, Category } from '../types';

// Yerleşik (silinemeyen) kategoriler. Yeni kategoriler "Kategori Yönetimi" ekranından eklenir.
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'tekstil', label: 'Tekstil', desc: 'Sadece tekstil deneyleri (Mukavemet, haslık, aşınma vb.)' },
  { id: 'kimyasal', label: 'Kimyasal', desc: 'Sadece kimyasal deneyler ve spektroskopi (LC-MS, GC-MS, SEM, XRD vb.)' },
  { id: 'su_atiksu', label: 'Su / atıksu', desc: 'Sadece su ve atıksu deneyleri (KOİ, BOİ, ağır metal vb.)' },
  { id: 'deri', label: 'Deri', desc: 'Sadece deri deneyleri (Krom VI, sürtme, çekme vb.)' },
];

export const LAB_TESTS: LabTest[] = [
  // --- KIMYASAL (ve Merkezi Cihazlar) ---
  {
    id: 'chem-qtof',
    code: 'CHM-101',
    name: 'Accurate-Mass Q-TOF LC/MS Spektrometresi',
    category: 'kimyasal',
    device: 'Agilent 6530 Accurate-Mass Q-TOF LC/MS',
    unit: 'Numune Adedi',
    price: 1850,
    discountEligible: true, // 1/11
    duration: '3-5 İş Günü',
    standard: 'EPA / In-House Metot',
    description: 'Yüksek çözünürlüklü kütle spektrometrisi ile nitel ve nicel hedefli/hedefsiz tarama analizi.'
  },
  {
    id: 'chem-gcms',
    code: 'CHM-102',
    name: 'GC-MS Gaz Kromatografisi - Kütle Spektrometresi',
    category: 'kimyasal',
    device: 'Thermo Scientific ISQ 7000 GC-MS',
    unit: 'Numune Adedi',
    price: 1400,
    discountEligible: true, // 2/11
    duration: '2-4 İş Günü',
    standard: 'EPA 8270E',
    description: 'Uçucu ve yarı uçucu organik bileşiklerin nitel ve nicel tayini.'
  },
  {
    id: 'chem-hplc',
    code: 'CHM-103',
    name: 'HPLC Yüksek Performanslı Sıvı Kromatografisi',
    category: 'kimyasal',
    device: 'Shimadzu Prominence HPLC UV/DAD/FLD',
    unit: 'Numune Adedi',
    price: 950,
    discountEligible: true, // 3/11
    duration: '2-3 İş Günü',
    standard: 'TS EN ISO 10473',
    description: 'Termal olarak kararsız ve uçucu olmayan bileşenlerin ayrılması ve konsantrasyon tayini.'
  },
  {
    id: 'chem-icpms',
    code: 'CHM-104',
    name: 'ICP-MS İndüktif Eşleşmiş Plazma Kütle Spektrometresi',
    category: 'kimyasal',
    device: 'PerkinElmer NexION 2000 ICP-MS',
    unit: 'Numune Adedi',
    price: 1650,
    discountEligible: true, // 4/11
    duration: '3-5 İş Günü',
    standard: 'EPA 200.8',
    description: 'Eser ve ultra eser düzeydeki elementlerin ve ağır metallerin ppb/ppt mertebesinde analizi.'
  },
  {
    id: 'chem-sem',
    code: 'CHM-105',
    name: 'SEM Taramalı Elektron Mikroskobu (EDS Dahil)',
    category: 'kimyasal',
    device: 'Zeiss Sigma 300 Field Emission SEM',
    unit: 'Saat',
    price: 1200,
    discountEligible: true, // 5/11
    duration: '2-4 İş Günü',
    standard: 'ISO 16700',
    description: 'Yüksek büyütmeli morfolojik yüzey analizi ve noktasal/bölgesel elementel haritalama.'
  },
  {
    id: 'chem-tem',
    code: 'CHM-106',
    name: 'TEM Geçirimli Elektron Mikroskobu',
    category: 'kimyasal',
    device: 'JEOL JEM-2100 Plus High-Resolution TEM',
    unit: 'Saat',
    price: 2100,
    discountEligible: true, // 6/11
    duration: '4-6 İş Günü',
    standard: 'ISO 29301',
    description: 'Atomik düzeyde iç yapı, kristal kafes ve nano ölçekli parçacık görüntüleme.'
  },
  {
    id: 'chem-ftir',
    code: 'CHM-107',
    name: 'FT-IR Fourier Dönüşümlü Kızılötesi Spektrometresi (ATR)',
    category: 'kimyasal',
    device: 'Bruker Vertex 70v FT-IR Spectrometer',
    unit: 'Numune Adedi',
    price: 450,
    discountEligible: true, // 7/11
    duration: '1-2 İş Günü',
    standard: 'ASTM E1252',
    description: 'Moleküler bağ yapısı ve fonksiyonel grup parmak izi analizi.'
  },
  {
    id: 'chem-xrd',
    code: 'CHM-108',
    name: 'XRD X-Işını Toz Kırınım Spektrometresi',
    category: 'kimyasal',
    device: 'Rigaku SmartLab X-Ray Diffractometer',
    unit: 'Numune Adedi',
    price: 750,
    discountEligible: true, // 8/11
    duration: '2-3 İş Günü',
    standard: 'ASTM D934',
    description: 'Kristal yapı faz analizi, kristalinit ve polimorfizm tespiti.'
  },
  {
    id: 'chem-afm',
    code: 'CHM-109',
    name: 'AFM Atomik Kuvvet Mikroskobu',
    category: 'kimyasal',
    device: 'Park Systems NX10 AFM',
    unit: 'Saat',
    price: 1100,
    discountEligible: true, // 9/11
    duration: '3-4 İş Günü',
    standard: 'ISO 11039',
    description: 'Nanometre çözünürlükte 3D topografi ve yüzey pürüzlülük karakterizasyonu.'
  },
  {
    id: 'chem-bet',
    code: 'CHM-110',
    name: 'BET Yüzey Alanı ve Gözenek Boyut Karakterizasyonu',
    category: 'kimyasal',
    device: 'Micromeritics 3Flex Surface Characterization',
    unit: 'Numune Adedi',
    price: 850,
    discountEligible: false,
    duration: '3-4 İş Günü',
    standard: 'ISO 9277',
    description: 'Spesifik yüzey alanı, mikro/mezo gözenek hacmi ve adsorpsiyon izotermleri.'
  },

  // --- TEKSTIL ---
  {
    id: 'tex-tensile',
    code: 'TEX-201',
    name: 'Kumaş Kopma ve Yırtılma Mukavemeti Testi',
    category: 'tekstil',
    device: 'Instron 5965 Tekstil Mukavemet Cihazı',
    unit: 'Numune Adedi',
    price: 600,
    discountEligible: true, // 10/11
    duration: '2-3 İş Günü',
    standard: 'TS EN ISO 13934-1 / TS EN ISO 13937-2',
    description: 'Dokuma ve örme kumaşların şerit/kavrama kopma dayanımı ve yırtılma direnci ölçümü.'
  },
  {
    id: 'tex-colorfast',
    code: 'TEX-202',
    name: 'Yıkama ve Sürtme Renk Haslığı Analizi',
    category: 'tekstil',
    device: 'Atlas Launder-Ometer & Crockmeter',
    unit: 'Numune Adedi',
    price: 350,
    discountEligible: false,
    duration: '2-3 İş Günü',
    standard: 'TS EN ISO 105-C06 / TS EN ISO 105-X12',
    description: 'Ev tipi yıkama ve kuru/yaş sürtme koşullarında renk solması ve lekeleme değerlendirmesi.'
  },
  {
    id: 'tex-pilling',
    code: 'TEX-203',
    name: 'Martindale Aşınma ve Boncuklanma (Pilling) Testi',
    category: 'tekstil',
    device: 'SDL Atlas Martindale Abrasion Tester',
    unit: 'Numune Adedi',
    price: 480,
    discountEligible: false,
    duration: '3-4 İş Günü',
    standard: 'TS EN ISO 12945-2 / TS EN ISO 12947-2',
    description: 'Kumaş yüzeyinde sürtünme sonucu oluşan tüylenme ve aşınma döngü direnci analizi.'
  },
  {
    id: 'tex-waterrepel',
    code: 'TEX-204',
    name: 'Su İticilik ve Su Geçirmezlik (Sprey & Hidrostatik)',
    category: 'tekstil',
    device: 'Shirley Hydrostatic Head Tester',
    unit: 'Numune Adedi',
    price: 420,
    discountEligible: false,
    duration: '2 İş Günü',
    standard: 'AATCC 22 / TS EN 20811',
    description: 'Kumaş yüzey ıslanma direnci ve hidrostatik su sütunu basınç dayanımı tayini.'
  },
  {
    id: 'tex-shrink',
    code: 'TEX-205',
    name: 'Boyutsal Değişim (Yıkama Çekmezliği) Tayini',
    category: 'tekstil',
    device: 'Wascator FOM 71 CLS Standart Yıkama',
    unit: 'Numune Adedi',
    price: 300,
    discountEligible: false,
    duration: '2 İş Günü',
    standard: 'TS EN ISO 5077',
    description: 'Yıkama ve kurutma sonrası en-boy çekme/uzama boyutsal stabilitesi tespiti.'
  },

  // --- SU / ATIKSU ---
  {
    id: 'wat-codbod',
    code: 'WAT-301',
    name: 'Kimyasal Oksijen İhtiyacı (KOİ) ve BOİ5 Analizi',
    category: 'su_atiksu',
    device: 'Hach DR6000 Spektrofotometre & OxiTop BOİ',
    unit: 'Numune Adedi',
    price: 520,
    discountEligible: true, // 11/11
    duration: '5 İş Günü',
    standard: 'SM 5220 D / SM 5210 B',
    description: 'Evsel ve endüstriyel atıksularda organik kirlilik yükünün spektrofotometrik ve manometrik ölçümü.'
  },
  {
    id: 'wat-metals',
    code: 'WAT-302',
    name: 'Ağır Metal Tayini (Pb, Cd, Cr, Cu, Zn, Ni, As)',
    category: 'su_atiksu',
    device: 'Agilent 5110 ICP-OES',
    unit: 'Numune Adedi',
    price: 680,
    discountEligible: false,
    duration: '3-4 İş Günü',
    standard: 'EPA 200.7 / SM 3120 B',
    description: 'İçme, yüzey ve atıksularda yönetmelik sınır değerleri kontrolü için çoklu metal analizi.'
  },
  {
    id: 'wat-tss',
    code: 'WAT-303',
    name: 'Toplam Askıda Katı Madde (AKM) ve Bulanıklık',
    category: 'su_atiksu',
    device: 'Mettler Toledo Analitik Terazi & Hach Turbidimeter',
    unit: 'Numune Adedi',
    price: 260,
    discountEligible: false,
    duration: '1-2 İş Günü',
    standard: 'SM 2540 D / TS EN ISO 7027',
    description: 'Gravimetrik yöntemle filtre edilen katı partikül derişimi ve nefelometrik bulanıklık.'
  },
  {
    id: 'wat-nutrients',
    code: 'WAT-304',
    name: 'Azot ve Fosfor Parametreleri (Amonyum, Nitrat, TP)',
    category: 'su_atiksu',
    device: 'Thermo Gallery Otomatik Diskret Analizör',
    unit: 'Numune Adedi',
    price: 490,
    discountEligible: false,
    duration: '2-3 İş Günü',
    standard: 'TS EN ISO 13395 / TS EN ISO 6878',
    description: 'Ötrofikasyon ve deşarj kriterleri kapsamında toplam azot ve fosfor bileşikleri tayini.'
  },
  {
    id: 'wat-phcond',
    code: 'WAT-305',
    name: 'pH, İletkenlik (EC) ve Çözünmüş Oksijen (ÇO)',
    category: 'su_atiksu',
    device: 'WTW Multi 3630 IDS Çok Parametreli Cihaz',
    unit: 'Numune Adedi',
    price: 180,
    discountEligible: false,
    duration: '1 İş Günü',
    standard: 'TS EN ISO 10523 / TS EN 27888',
    description: 'Temel fizikokimyasal su kalitesi parametrelerinin anlık ve laboratuvar ölçümü.'
  },

  // --- DERİ ---
  {
    id: 'lea-cr6',
    code: 'LEA-401',
    name: 'Deri Krom VI (Krom 6) Tayini',
    category: 'deri',
    device: 'Shimadzu UV-1900i Spektrofotometre / HPLC',
    unit: 'Numune Adedi',
    price: 880,
    discountEligible: false,
    duration: '2-3 İş Günü',
    standard: 'TS EN ISO 17075-1 / TS EN ISO 17075-2',
    description: 'Deri materyallerinde kanserojen ve alerjen hekzavalan kromun kolorimetrik tayini.'
  },
  {
    id: 'lea-strength',
    code: 'LEA-402',
    name: 'Deri Çekme Dayanımı ve Uzama Yüzdesi',
    category: 'deri',
    device: 'Galdabini Sun 2.5 Deri Çekme Cihazı',
    unit: 'Numune Adedi',
    price: 550,
    discountEligible: false,
    duration: '2 İş Günü',
    standard: 'TS EN ISO 3376',
    description: 'Deri ve suni deri numunelerinde maksimum çekme gerilimi ve kopma uzaması testi.'
  },
  {
    id: 'lea-veslic',
    code: 'LEA-403',
    name: 'Veslic Sürtme Haslığı (Kuru / Yaş / Ter)',
    category: 'deri',
    device: 'Giuliani Veslic Rub Fastness Tester',
    unit: 'Numune Adedi',
    price: 460,
    discountEligible: false,
    duration: '2-3 İş Günü',
    standard: 'TS EN ISO 11640',
    description: 'Ayakkabılık ve döşemelik derilerde keçeli diskle yüzey bitim dayanımı testi.'
  },
  {
    id: 'lea-watervapor',
    code: 'LEA-404',
    name: 'Su Buharı Geçirgenliği ve Emilimi Testi',
    category: 'deri',
    device: 'SATRA STM 473 Su Buharı Geçirgenlik Cihazı',
    unit: 'Numune Adedi',
    price: 490,
    discountEligible: false,
    duration: '2 İş Günü',
    standard: 'TS EN ISO 14268',
    description: 'Deri konfor özellikleri için su buharı difüzyon katsayısı ve absorbans kapasitesi.'
  },
  {
    id: 'lea-phfat',
    code: 'LEA-405',
    name: 'Deri pH Değeri ve Ekstrakte Edilebilir Madde/Yağ',
    category: 'deri',
    device: 'Soxhlet Ekstraksiyon & WTW pH Metre',
    unit: 'Numune Adedi',
    price: 520,
    discountEligible: false,
    duration: '3 İş Günü',
    standard: 'TS EN ISO 4045 / TS EN ISO 4048',
    description: 'Sulu ekstrakt pH derecesi ve derideki doğal/sentetik yağlayıcı oranlarının tespiti.'
  }
];

export const INITIAL_PROFORMAS: ProformaRequest[] = [];

export const INITIAL_APPLICATIONS: AnalysisApplication[] = [];

export const INITIAL_FILES: UploadedFile[] = [];

export const INITIAL_FEEDBACK: FeedbackMessage[] = [];

// Sunum Sırasında Canlı Gösterim İçin Örnek Veriler (1 Tıkla Yüklenebilir)
export const SAMPLE_APPLICATIONS: AnalysisApplication[] = [
  {
    id: 'app-sample-1',
    applicationNo: 'ANL-2026-0042',
    createdAt: '2026-10-12 10:30',
    category: 'kimyasal',
    testId: 'chem-qtof',
    testName: 'Accurate-Mass Q-TOF LC/MS Spektrometresi',
    device: 'Agilent 6530 Accurate-Mass Q-TOF LC/MS',
    customerName: 'Araştırmacı',
    customerEmail: 'arastirma@usak.edu.tr',
    projectType: 'bap',
    projectCode: 'UBATAM-BAP-2026-04',
    sampleCount: 5,
    sampleCodes: 'QTOF-01A, QTOF-01B, QTOF-02, QTOF-03, QTOF-04',
    sampleState: 'Sıvı (Metanollü Ekstrakt)',
    storageCondition: '-20°C Derin Dondurucu',
    hazardInfo: ['Uçucu / Organik Çözücü'],
    returnSamples: false,
    status: 'TAMAMLANDI',
    reportUrl: '/reports/ANL-2026-0042.pdf',
    totalPrice: 8880,
    currentStageHistory: [
      { stage: 'BASVURU', date: '2026-10-12 10:30', note: 'Online analiz başvurusu UBATAM üzerinden oluşturuldu.', completed: true },
      { stage: 'KABUL_EDILDI', date: '2026-10-12 14:15', note: 'Numuneler teslim alındı, fiziksel kabul kriterleri sağlandı.', completed: true },
      { stage: 'TEST_ASAMASINDA', date: '2026-10-13 09:00', note: 'Cihaz kalibrasyonu yapıldı, kütle spektrometre ölçümü tamamlandı.', completed: true },
      { stage: 'TAMAMLANDI', date: '2026-10-14 11:45', note: 'Akredite test sonuç raporu onaylandı ve PDF olarak oluşturuldu.', completed: true }
    ]
  },
  {
    id: 'app-sample-2',
    applicationNo: 'ANL-2026-0089',
    createdAt: '2026-10-13 11:20',
    category: 'kimyasal',
    testId: 'chem-gcms',
    testName: 'GC-MS Gaz Kromatografisi - Kütle Spektrometresi',
    device: 'Thermo Scientific ISQ 7000 GC-MS',
    customerName: 'Araştırmacı',
    customerEmail: 'arastirma@usak.edu.tr',
    projectType: 'tubitak',
    projectCode: 'TUBITAK-1001-224M',
    sampleCount: 3,
    sampleCodes: 'GCMS-S1, GCMS-S2, GCMS-S3',
    sampleState: 'Katı / Polimer Film',
    storageCondition: 'Oda Sıcaklığı (Nem Kontrollü)',
    hazardInfo: ['Zararsız'],
    returnSamples: true,
    status: 'TEST_ASAMASINDA',
    totalPrice: 5040,
    currentStageHistory: [
      { stage: 'BASVURU', date: '2026-10-13 11:20', note: 'Online başvuru oluşturuldu.', completed: true },
      { stage: 'KABUL_EDILDI', date: '2026-10-13 16:30', note: 'Numune kabul birimi teslim aldı.', completed: true },
      { stage: 'TEST_ASAMASINDA', date: '2026-10-14 08:30', note: 'Kromatografi kolonu şartlandırıldı, analiz sürüyor.', completed: true },
      { stage: 'TAMAMLANDI', date: '', note: 'Raporlama aşamasına geçilecek.', completed: false }
    ]
  },
  {
    id: 'app-sample-3',
    applicationNo: 'ANL-2026-0112',
    createdAt: '2026-10-14 09:10',
    category: 'tekstil',
    testId: 'tex-tensile',
    testName: 'Kumaş Kopma ve Yırtılma Mukavemeti',
    device: 'Instron 5965 Üniversal Test Cihazı (5 kN)',
    customerName: 'Araştırmacı',
    customerEmail: 'arastirma@usak.edu.tr',
    projectType: 'sanayi',
    sampleCount: 2,
    sampleCodes: 'KMS-A1, KMS-B2',
    sampleState: 'Dokuma Kumaş',
    storageCondition: 'Standart Atmosfer Şartları (20°C, %65 Nem)',
    hazardInfo: ['Zararsız'],
    returnSamples: false,
    status: 'KABUL_EDILDI',
    totalPrice: 1152,
    currentStageHistory: [
      { stage: 'BASVURU', date: '2026-10-14 09:10', note: 'Başvuru formu dolduruldu.', completed: true },
      { stage: 'KABUL_EDILDI', date: '2026-10-14 13:00', note: 'Numuneler kondisyonlama odasına alındı.', completed: true },
      { stage: 'TEST_ASAMASINDA', date: '', note: 'Test cihazı sırası bekleniyor.', completed: false },
      { stage: 'TAMAMLANDI', date: '', note: 'Beklemede.', completed: false }
    ]
  }
];

export const SAMPLE_PROFORMAS: ProformaRequest[] = [
  {
    id: 'prf-sample-1',
    proformaNo: 'PRF-2026-019',
    createdAt: '2026-10-11 14:00',
    customerName: 'Araştırmacı',
    customerEmail: 'arastirma@usak.edu.tr',
    customerPhone: '0555 123 45 67',
    institution: 'Uşak Üniversitesi',
    projectType: 'BAP',
    items: [
      {
        id: 'item-1',
        testId: 'chem-qtof',
        testName: 'Accurate-Mass Q-TOF LC/MS Spektrometresi',
        device: 'Agilent 6530 Accurate-Mass Q-TOF LC/MS',
        unitType: 'Numune Adedi',
        unitPrice: 1850,
        quantity: 10,
        projectType: 'BAP',
        projectCode: 'BAP-2026-01',
        discountRate: 0.20,
        discountAmount: 3700,
        netPrice: 14800
      },
      {
        id: 'item-2',
        testId: 'chem-sem',
        testName: 'SEM Taramalı Elektron Mikroskobu (EDS Dahil)',
        device: 'Zeiss Sigma 300 Field Emission SEM',
        unitType: 'Saat',
        unitPrice: 1200,
        quantity: 5,
        projectType: 'BAP',
        projectCode: 'BAP-2026-01',
        discountRate: 0.10,
        discountAmount: 600,
        netPrice: 5400
      }
    ],
    subtotal: 24500,
    totalDiscount: 4300,
    taxAmount: 4040,
    grandTotal: 24240,
    status: 'ONAYLANDI',
    approvedAt: '2026-10-11 16:30',
    approvedBy: 'Uzm. Dr. Ahmet Yılmaz (UBATAM Memur Onayı)',
    officerNote: 'BAP proje kodu doğrulandı, 11 Deney iskonto kuralı kontrol edildi ve proforma onaylandı.'
  },
  {
    id: 'prf-sample-2',
    proformaNo: 'PRF-2026-024',
    createdAt: '2026-10-14 10:15',
    customerName: 'Araştırmacı',
    customerEmail: 'arastirma@usak.edu.tr',
    customerPhone: '0555 987 65 43',
    institution: 'Uşak Üniversitesi',
    projectType: 'SANAYİ',
    items: [
      {
        id: 'item-3',
        testId: 'wat-codbod',
        testName: 'Kimyasal Oksijen İhtiyacı (KOİ) ve BOİ5 Analizi',
        device: 'Hach DR6000 Spektrofotometre & OxiTop BOİ',
        unitType: 'Numune Adedi',
        unitPrice: 520,
        quantity: 12,
        projectType: 'SANAYİ',
        discountRate: 0.20,
        discountAmount: 1248,
        netPrice: 4992
      }
    ],
    subtotal: 6240,
    totalDiscount: 1248,
    taxAmount: 998.4,
    grandTotal: 5990.4,
    status: 'ONAY_BEKLIYOR'
  }
];

export const SAMPLE_FILES: UploadedFile[] = [
  {
    id: 'f-sample-1',
    fileName: 'Ziraat_Bankasi_Dekont_ANL-2026-0042.pdf',
    fileType: 'application/pdf',
    category: 'Dekont',
    size: '1.2 MB',
    uploadedAt: '2026-10-12 11:00',
    relatedNo: 'ANL-2026-0042'
  },
  {
    id: 'f-sample-2',
    fileName: 'Numune_Guvenlik_Bilgi_Formu_MSDS.pdf',
    fileType: 'application/pdf',
    category: 'SDS/MSDS',
    size: '850 KB',
    uploadedAt: '2026-10-13 11:35',
    relatedNo: 'ANL-2026-0089'
  }
];

export const BANK_DETAILS = {
  accountName: 'Uşak Üniversitesi Döner Sermaye İşletme Müdürlüğü',
  bankName: 'T.C. Ziraat Bankası A.Ş.',
  branch: 'Uşak Üniversitesi Kampüs Şubesi (Şube Kodu: 2184)',
  iban: 'TR64 0001 0002 1840 0050 0987 65',
  currency: 'TRY (Türk Lirası)',
  taxOffice: 'Uşak Vergi Dairesi Müdürlüğü',
  taxNumber: '894 004 7812',
  descriptionNote: 'Açıklama alanına mutlaka: UBATAM [Proforma No veya Analiz No] ve [Ad Soyad / Kurum] bilgisi yazılmalıdır. Örnek: "UBATAM-PRF-2026-XXXX Ad Soyad"'
};

