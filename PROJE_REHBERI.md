# UBATAM Analiz Portalı — Proje Rehberi

Uşak Üniversitesi UBATAM laboratuvarına analiz başvurusu, fiyat teklifi (proforma), resmî formlar ve online ödeme için web portalı.

**Ekip:** Asım Emre Giritoğlu (255501050) · Cihan Balcı (245501186)
**Teknolojiler:** React 19 + TypeScript (arayüz) · PHP 8 (sunucu API) · MySQL / WampServer (veritabanı) · Tailwind CSS · Vite · İyzico (ödeme)

---

## Nasıl çalıştırılır?

1. Masaüstündeki **"UBATAM Sunumu Başlat"** kısayoluna çift tıkla (Wamp'ı açar, siteyi ve VS Code'u açar).
   Ya da Wamp'ı aç → tarayıcıda `http://localhost/ubatam/`
2. Admin girişi: **admin / admin**
3. Örnek müşteri hesapları (şifre hepsinde `ornek12345`):
   - `ayse.yilmaz@ornek.example` — Uşak Üniversitesi (kimyasal analizler)
   - `mehmet.demir@abctekstil.example` — ABC Tekstil (tekstil analizleri)
   - `zeynep.kaya@derisan.example` — Deri OSB Arıtma (su/atıksu ve deri)
4. Kodu değiştirdikten sonra siteyi güncellemek için: `derle.bat` (veya `npm run build`)

---

## Sistem nasıl işliyor? (akış)

```
Tarayıcı (React arayüz)  ──fetch──▶  PHP API (api/*.php)  ──PDO──▶  MySQL (ubatam_db)
                                         │
                                         └──▶ İyzico (online ödeme)
```

1. Müşteri kayıt olur → **Analiz Talep Formu (P.02-FR.01)** ile başvuru yapar.
2. Memur numuneyi **kabul / red** eder → analiz 4 aşamada ilerler: Başvuru → Kabul → Test → Tamamlandı.
3. Çoklu deney için **proforma** istenir → memur onaylar → müşteri **Teklif-Sözleşme (P.02-FR-02)** formunu sitede kabul eder.
4. Müşteri **İyzico** ile kartla öder (kart bilgisi sitemize gelmez).
5. Müşteri **Memnuniyet Anketi (P.04-FR.01)** doldurur → kalite birimi ortalamaları görür, gerekirse DF açar.

---

## Klasörler ve dosyalar

### Ana klasör
| Dosya | Ne işe yarar |
|---|---|
| `index.php` | Site açıldığında çalışan giriş dosyası; veritabanını hazırlar ve derlenmiş arayüzü (`dist/index.html`) gösterir |
| `db.php` | MySQL bağlantısı. Veritabanı ve tablolar yoksa **otomatik oluşturur**, ilk admin hesabını açar |
| `ubatam_db.sql` | Veritabanının SQL yedeği (phpMyAdmin'den içe aktarılabilir) |
| `sunum_baslat.bat` | Wamp + site + VS Code'u tek tıkla açar |
| `baslat.bat` / `derle.bat` | Geliştirme sunucusunu başlatır / arayüzü derler |
| `package.json` | Kullanılan JavaScript paketleri ve komutlar (`npm run build`) |
| `vite.config.ts` | Derleme aracı (Vite) ayarları |
| `tsconfig.json` | TypeScript ayarları |
| `.gitignore` | GitHub'a gönderilmeyecek dosyalar (node_modules, İyzico gizli anahtarları) |

### `api/` — Sunucu tarafı (PHP)
| Dosya | Ne işe yarar |
|---|---|
| `session.php` | Oturum, CSRF güvenliği ve rol kontrolü (müşteri / memur / admin). Bütün API dosyaları bunu kullanır |
| `auth.php` | Giriş, kayıt, çıkış. Şifreler `password_hash` ile şifreli saklanır; hatalı denemeler sınırlanır |
| `applications.php` | Analiz başvuruları: listeleme, kaydetme, aşama güncelleme, **numune kabul/red** |
| `proformas.php` | Fiyat teklifleri: oluşturma (tutar sunucuda yeniden hesaplanır), memur onayı, **sözleşme kabulü** |
| `surveys.php` | **P.04-FR.01** memnuniyet anketleri ve DF (düzeltici faaliyet) bölümü |
| `payments.php` | **İyzico** ödemesini başlatır, ödeme geçmişini listeler (tutar veritabanından alınır) |
| `iyzico_callback.php` | İyzico ödeme sonrası buraya döner; ödeme İyzico'dan tekrar doğrulanıp kaydedilir |
| `iyzico.php` | İyzico ile imzalı (HMAC-SHA256) iletişim fonksiyonları |
| `iyzico_config.example.php` | İyzico API anahtarları için örnek ayar dosyası |
| `signature.php` | Kullanıcının **imza resmini** (PNG/JPG) yükler/siler. Belge imzalanınca resim belgeye kopyalanır |
| `catalog.php` | Admin'in eklediği kategori ve deneyler |
| `users.php` | Kullanıcı yetki yönetimi (müşteriyi memur yapma) — sadece admin |
| `test_db.php` | Veritabanı bağlantı test sayfası |

### `src/` — Arayüz (React + TypeScript)
| Dosya | Ne işe yarar |
|---|---|
| `main.tsx` | Uygulamayı başlatır |
| `App.tsx` | Ana bileşen: oturum, sayfa geçişleri, tüm verilerin durumu |
| `types.ts` | Veri tipleri (başvuru, proforma, anket, ödeme…) |
| `index.css` | Genel stiller ve **yazdırma (A4) ayarları** |
| `services/auth.ts` | Giriş istekleri ve CSRF anahtarı |
| `services/api.ts` | PHP API'ye istek atan fonksiyonlar |
| `data/mockData.ts` | Varsayılan kategoriler, deney kataloğu (fiyat, cihaz, standart), banka bilgileri |
| `utils/categories.ts` | Kategori yardımcı fonksiyonları |

### `src/components/` — Ekranlar
| Dosya | Ekran |
|---|---|
| `AuthModal.tsx` | Giriş / kayıt ekranı |
| `Navbar.tsx`, `Sidebar.tsx` | Üst menü ve sol menü |
| `DashboardView.tsx` | Ana sayfa özetleri |
| `NewApplicationView.tsx` | Yeni analiz başvurusu — **P.02-FR.01 Analiz Talep Formu** alanları |
| `TalepFormuModal.tsx` | **P.02-FR.01** resmî form görünümü + memurun numune kabul/red paneli |
| `ProformaRequestView.tsx` | Çoklu proforma talebi ve iskonto hesabı |
| `ApprovedProformasView.tsx` | Onaylı teklifler; proforma PDF ve sözleşme butonları |
| `ProformaDocumentModal.tsx` | Tek sayfa A4 resmî proforma |
| `TeklifSozlesmeModal.tsx` | **P.02-FR-02 Teklif-Sözleşme** (3 sayfa, 7 madde) + müşterinin dijital kabulü |
| `MyAnalysesView.tsx`, `AnalysisDetailModal.tsx` | Analizlerin 4 aşamalı takibi ve detayı |
| `OfficerApprovalModal.tsx` | Memur onay paneli |
| `StatisticsView.tsx` | 2026 analiz istatistikleri ve grafikler |
| `PriceListView.tsx` | Analiz fiyat listesi |
| `BankAccountsView.tsx`, `OnlinePaymentPanel.tsx` | IBAN bilgileri ve **İyzico** online ödeme |
| `SatisfactionSurveyView.tsx` | **P.04-FR.01 Müşteri Memnuniyeti** anketi ve sonuçları |
| `FeedbackView.tsx` | İstek / şikayet / geri bildirim |
| `FileUploadView.tsx` | Belge yükleme ekranı |
| `CategoryManagementView.tsx` | Kategori ve deney ekleme (memur/admin) |
| `UserManagementView.tsx` | Kullanıcı yetkileri (admin) |
| `SignatureUpload.tsx` | "İmzam" kutusu: imza resmi yükleme ve belgelerdeki imza alanı |
| `OfficialDocument.tsx` | Resmî formların ortak başlığı ve yazdırma penceresi |
| `ReportDocumentModal.tsx` | Analiz sonuç raporu |

### Otomatik oluşan klasörler (elle düzenlenmez)
| Klasör | Açıklama |
|---|---|
| `dist/`, `assets/` | Derlenmiş site dosyaları (`derle.bat` üretir) |
| `node_modules/` | İndirilen JavaScript paketleri (`npm install` üretir) |

---

## Veritabanı tabloları (`ubatam_db`)
| Tablo | İçerik |
|---|---|
| `portal_users` | Kullanıcılar ve rolleri |
| `applications` | Analiz başvuruları (talep formu ve numune kabul bilgisi `form_data` içinde) |
| `portal_proformas` | Fiyat teklifleri ve sözleşme kabulleri |
| `portal_surveys` | Memnuniyet anketleri |
| `portal_payments` | Online ödemeler (kart numarası saklanmaz, yalnızca son 4 hane) |
| `portal_catalog` | Sonradan eklenen kategori / deneyler |
| `officer_logs`, `user_role_logs` | Memur işlemleri ve yetki değişikliği kayıtları |

---

## İmzalar nasıl çalışıyor?
- Her kullanıcı imza resmini (PNG / JPG, en fazla 400 KB) bir kez yükler — sözleşme veya talep formu penceresindeki **"İmzam"** kutusundan.
- Müşteri imzası: Teklif-Sözleşme kabulünde (zorunlu) ve yeni başvuruların Talep Formu'nda görünür.
- Memur imzası: numune kabulde Talep Formu'na, proforma onayında proformaya ve sözleşmeye eklenir.
- İmza, belge imzalandığı anda belgeye kopyalanır; sonradan imza değişse bile eski belgeler aynı kalır.
- Not: Bu bir **elektronik onay + imza görselidir**; 5070 sayılı kanundaki nitelikli e-imza değildir (ileride e-imza / mobil imza entegre edilebilir).

## Güvenlik önlemleri
- Şifreler `password_hash` ile şifrelenir; hatalı giriş denemeleri sınırlanır
- Her POST isteğinde CSRF anahtarı kontrol edilir
- Yetki kontrolü sunucuda yapılır (müşteri başkasının kaydını göremez)
- SQL sorgularında prepared statement kullanılır (SQL enjeksiyonuna karşı)
- Ödeme tutarı tarayıcıdan değil veritabanından alınır; kart bilgisi sitemize hiç gelmez

## İyzico'yu etkinleştirme
1. https://sandbox-merchant.iyzipay.com adresinden ücretsiz test hesabı aç
2. `api/iyzico_config.example.php` dosyasını `api/iyzico_config.php` adıyla kopyala
3. Hesaptaki API anahtarı ve gizli anahtarı bu dosyaya yaz
4. Test kartı: `5528 7900 0000 0008`, son kullanma ileri bir tarih, CVC `123`
