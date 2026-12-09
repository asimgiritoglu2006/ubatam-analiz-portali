/**
 * TEKLİF-SÖZLEŞME FORMU (P.02-FR-02) PENCERESİ
 * Onaylı proformadan 3 sayfalık resmî sözleşme oluşturur (7 madde: işin konusu, genel hükümler,
 * ödeme, geçerlilik, metotlar, fiyat teklifi, teklifin kabulü). Müşteri sözleşmeyi buradan dijital olarak kabul eder.
 */
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { LabTest, ProformaRequest } from '../types';
import { BANK_DETAILS } from '../data/mockData';
import { DocHeader, DocumentModal, fmtTL } from './OfficialDocument';
import { acceptContract } from '../services/api';
import { SignatureUpload, SignatureImage } from './SignatureUpload';

interface Props {
  proforma: ProformaRequest | null;
  tests: LabTest[];
  isCustomer: boolean;
  onClose: () => void;
  onAccepted: (prf: ProformaRequest) => void;
}

const PROVIDER = {
  name: 'Uşak Üniversitesi UBATAM Ölçüm ve Analiz Laboratuvarı',
  address: 'Uşak Üniversitesi 1 Eylül Kampüsü, 64200 Merkez / UŞAK',
  phone: '0 (276) 221 21 21',
  email: 'ubatam.kalite@usak.edu.tr'
};

// Resmî P.02-FR-02 formundaki "2. GENEL HÜKÜMLER" maddeleri (formdan birebir alınmıştır)
const HUKUMLER = [
  'Yürütülecek olan çalışmalar süresince MÜŞTERİ bünyesinde edinilen tüm bilgi, doküman ve gözlemler Ubatam Ölçüm ve Analiz Laboratuvarı tarafından üçüncü şahıslar nezdinde kesinlikle gizli tutulacaktır.',
  'Ölçüm, işletmenin çalıştığı bir zamanda müşteri ile birlikte belirlenerek yapılır.',
  'Ölçümler, ilgili mevzuat ve/veya akreditasyon kapsamında belirtilen ölçüm metotlarına uygun yapılır, raporda bu ölçümlerin ortalaması kullanılacaktır.',
  'Ölçüm sonrası hazırlanacak rapor için gerekli olan; tesis planları, faaliyet alanı, 1/25.000 ölçekli topoğrafik harita, prosesin tanıtımı vb. dokümanlar müşteri tarafından temin edilir.',
  'Müşteri, limitlerin dışında çıkan parametrelerin deney tekrarlarını talep etmesi durumunda; yapılacak ölçümler için bu teklifte belirtilen birim fiyatlar üzerinden yeniden fatura düzenlenir.',
  'Ubatam Ölçüm ve Analiz Laboratuvarı, ölçüm personeline, Müşteri tesislerinde yürütülen çalışmalar ile ilgili her türlü lojistik desteği (220V elektrik enerjisi, uzatma kablosu, merdiven vb.) gerektiğinde sağlar.',
  'Ölçüm esnasında, ölçüm sayılarında değişiklik olması durumunda birim fiyat üzerinden hesaplanarak fiyat teklifi revize edilecektir.',
  'Ölçüm raporlarının teslimi; ölçüm tamamlandıktan ve müşteri tarafından sağlanacak olan dokümanların tesliminden itibaren maksimum 4 (dört) haftadır. Tekstil laboratuvarlarında; ilgili tekstil numuneleri için, ödemenin yapılmasını takiben deney/analiz işlemlerine başlanmaktadır.',
  'Birim fiyatlarımız T.C. Çevre ve Şehircilik Bakanlığı tarafından belirlenen yürürlükteki asgari fiyat tarifesine uygun düzenlenmiştir. Bu fiyatların altında ölçüm yapılması Çevre ve Şehircilik Bakanlığı tarafından yasaklanmıştır.',
  'Su/Atıksu analizleri kapsamında, Çevre ve Şehircilik Bakanlığı MELBES yazılımı üzerinden atanan ve kabul edilen işlerde, Teklif-Sözleşme Formu (P.02-FR.02) başvuruyu yapan ilgili firma/kişiye MELBES üzerinden belirtilen mail adresine iletilmiş olması, ilgili firmanın bu sözleşmedeki madde veya maddeleri numune alım işi başlamadan 24 saat içinde itiraz etmediği takdirde sözleşmeyi kabul etmiş olur. Numune alımı için ilk olarak ilgili firmaya gidildiğinde, firma yetki/yetkilileri formun imzalı bir nüshasını UBATAM Personeline teslim etmesi gerekir. İlgili firma/şahıs tarafından sözleşmenin imzalı nüshasının UBATAM personeline teslim edilmemesi halinde, sözleşme başvuru sahibi tarafından kabul edilmiş sayılır.',
  'Analizi yapılması istenen parametre/parametreler istek sütununa çarpı (x) ile işaretlenmelidir.',
  '(*) ile işaretli parametreler laboratuvarımız bünyesinde gerçekleştirilmekte olup, TÜRKAK akreditasyon kapsamı ve/veya Çevre ve Şehircilik Bakanlığı Çevre Analiz Yeterlilik Belgesi kapsamı dışındadır.',
  'Bu sözleşme Türkiye Cumhuriyeti kanunları çerçevesinde geçerlidir. Anlaşmazlık durumunda taraflar UŞAK İş Mahkemelerine başvururlar.',
  'Laboratuvarımız akreditasyon kapsamında olup önceden tahmin edilemeyen sebeplerden dolayı (iş yoğunluğu, cihaz arızası vb.) hizmet veremediği durumlarda işi taşerona verebilir. İş birliği veya taşeron kullanımı durumunda müşteri yazılı olarak bilgilendirilir.',
  'Deney sonuçları ile ilgili uygunluk değerlendirmesi verildiğinde mevzuatta belirlenen karar kuralı kullanılır. Eğer mevzuatta belirlenmiş bir karar kuralı yok ise, ölçüm belirsizliği değeri ‘Basit Kabul Kuralına’ göre değerlendirilir ve sonuçlar güven düzeyi ve ölçüm belirsizliği değerlendirilmeden olduğu gibi raporlanır. Aksi taleplerin laboratuvarımıza resmi dilekçe ile bildirilmesi gerekmektedir.',
  'Laboratuvarımız sözleşmeye konu faaliyetlerinden doğan sonuçları, ticari ve istatistiki bilgileri, taraflar arasındaki yazılı ve sözlü bilgi akışını, müşterinin yazılı ön onayı olmaksızın, hiçbir yolla veya şekilde açıklamayacaktır. Ancak müşterinin faaliyetleri ile ilgili bilgileri, yürürlükteki kanunlar, yönetmelikler veya kurallar gereği resmi olarak sormaya yetkili üçüncü şahıslara açıklaması gerektiği durumlarda; yasal otorite müşterinin haberi olmadan müşteriye dair bilgilere ulaşmak isterse, bilgilerin paylaşıldığı ile ilgili hususta kanun yasakladığı durumlarda müşteriye bilgi verilmez. Kanun yasaklamadığı durumlarda müşteriye bilgi verilir.',
  'Müşteri dışındaki (ör. şikâyetçi, Bakanlık vb.) kaynaklardan elde edilen müşteri hakkındaki bilgiler ve kaynak, bilgilerin sağlayıcısı kaynak tarafından onaylanmadığı müddetçe müşteriyle paylaşılmayacaktır.',
  'Laboratuvarımız müşteri bilgilerinin gizliliğinden yasal yükümlülükler doğrultusunda sorumludur.',
  'UDK (Ubatam Ölçüm ve Analiz Laboratuvarı); müşterileri ile yaptığı sözleşmelere TÜRKAK’ın gerektiğinde ve uygulanabilir olduğunda UDK tarafından verilen hizmetin incelenmesi amacı ile kendilerini yerinde ziyaret etmesini ve UDK tarafından yapılan denetimle ilgili gerekli bilgileri almasını sağlayacak maddeleri koymayı kabul eder.',
  'TÜRKAK UDK’ya ve UDK’nın müşterilerine haber vermeksizin denetim/ziyaret gerçekleştirebilir. UDK bu denetimleri ve bu amaçla oluşturulan denetim ekibi ile işbirliği yapmayı kabul eder.'
];

export const TeklifSozlesmeModal: React.FC<Props> = ({ proforma, tests, isCustomer, onClose, onAccepted }) => {
  const [signer, setSigner] = useState('');
  const [title, setTitle] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hasSig, setHasSig] = useState(false);

  useEffect(() => { setSigner(proforma?.customerName || ''); setTitle(''); setAgree(false); setError(''); }, [proforma?.id]);
  if (!proforma) return null;

  const p = proforma;
  const kabul = p.sozlesmeKabul;
  const tarih = (p.approvedAt || p.createdAt).slice(0, 10);
  const PAGES = 3;
  const testOf = (id: string) => tests.find(t => t.id === id);
  const head = (n: number) => (
    <DocHeader code="P.02-FR-02" title="TEKLİF-SÖZLEŞME FORMU" page={n} pages={PAGES}
      extra={<tr><td colSpan={2}>Teklif Tarihi: <strong>{tarih}</strong></td><td>Teklif Kodu: <strong>{p.proformaNo}</strong></td></tr>} />
  );

  // Müşterinin dijital kabulü: ad soyad + onay kutusu zorunlu; sunucu yalnızca onaylı ve kendi teklifini kabul ettirir
  const submit = async () => {
    if (!agree) { setError('Lütfen sözleşme hükümlerini okuduğunuzu onaylayınız.'); return; }
    if (!hasSig) { setError('Lütfen önce imza resminizi yükleyiniz.'); return; }
    setBusy(true); setError('');
    const res = await acceptContract(p.id, signer.trim(), title.trim());
    setBusy(false);
    if (!res.success) { setError(res.error || 'Kaydedilemedi.'); return; }
    onAccepted(res.data);
  };

  // 3 sayfa: (1) işin konusu ve taraflar, (2) genel hükümler-ödeme-geçerlilik, (3) metotlar-fiyat-kabul
  const pages = (
    <>
      <div className="doc-page">
        {head(1)}
        <h3 style={{ fontWeight: 800, margin: '4px 0' }}>1. TEKLİF İŞİN KONUSU:</h3>
        <table className="doc-table mb-3">
          <tbody>
            <tr><th rowSpan={4} style={{ width: '18%' }}>Müşteri</th><td style={{ width: '20%' }}>ŞİRKET ADI</td><td>{p.institution || p.customerName}</td></tr>
            <tr><td>ADRES</td><td>-</td></tr>
            <tr><td>TELEFON</td><td>{p.customerPhone || '-'}</td></tr>
            <tr><td>FAKS</td><td>-</td></tr>
            <tr><th rowSpan={2}>Müşteri Yetkilisi</th><td>ADI SOYADI / GÖREVİ</td><td>{p.customerName}{kabul?.gorev ? ` / ${kabul.gorev}` : ''}</td></tr>
            <tr><td>e-mail</td><td>{p.customerEmail}</td></tr>
            <tr><th rowSpan={4}>Hizmet Sağlayıcı Firma</th><td>ŞİRKET ADI</td><td>{PROVIDER.name}</td></tr>
            <tr><td>ADRES</td><td>{PROVIDER.address}</td></tr>
            <tr><td>TELEFON</td><td>{PROVIDER.phone}</td></tr>
            <tr><td>FAKS</td><td>-</td></tr>
            <tr><th rowSpan={2}>Hizmet Sağlayıcı Yetkilisi</th><td>ADI SOYADI</td><td>{p.approvedBy || '-'}</td></tr>
            <tr><td>e-mail</td><td>{PROVIDER.email}</td></tr>
            <tr><td colSpan={2}>Revizyon / Revizyon Tarihi</td><td>Rev.06</td></tr>
          </tbody>
        </table>
        <p style={{ marginBottom: '6px' }}>
          {p.createdAt.slice(0, 10)} tarihli portal başvurusuna istinaden hazırlamış olduğumuz <strong>{p.items.map(i => i.testName).join(', ')}</strong> analizlerine
          ilişkin fiyat teklifimiz, analizlerde kullanılacak metotlar, ödeme şekli, yasal şartlar ve diğer konuları da içeren fiyat teklifimiz ekli sayfalarda görüşlerinize sunulmuştur.
        </p>
        <p>Teklifimizin kabul görmesini ümit eder; iyi çalışmalar dileriz.</p>
        <p style={{ marginTop: '6px', fontWeight: 700 }}>Saygılarımızla</p>
      </div>

      <div className="doc-page">
        {head(2)}
        <h3 style={{ fontWeight: 800, margin: '4px 0' }}>2. GENEL HÜKÜMLER</h3>
        <ol style={{ paddingLeft: '14px', listStyle: 'decimal', fontSize: '9px', lineHeight: 1.4 }}>
          {HUKUMLER.map((h, i) => <li key={i} style={{ marginBottom: '2px' }}>{h}</li>)}
        </ol>
        <h3 style={{ fontWeight: 800, margin: '8px 0 4px' }}>3. ÖDEME</h3>
        <p>Ödeme KDV dâhil tutar üzerinden gerçekleştirilecek olup; rapor tesliminden önce yapılmalıdır. Birden fazla numune alımlarında da, her numuneye ait rapor çıkmadan önce ödemenin yapılması gerekmektedir.</p>
        <table className="doc-table" style={{ margin: '4px 0' }}>
          <tbody>
            <tr><td style={{ width: '22%' }}>Banka Adı</td><td>{BANK_DETAILS.bankName}</td></tr>
            <tr><td>Şube Adı</td><td>{BANK_DETAILS.branch}</td></tr>
            <tr><td>Hesap Adı</td><td>{BANK_DETAILS.accountName}</td></tr>
            <tr><td>IBAN No</td><td style={{ fontFamily: 'monospace' }}>{BANK_DETAILS.iban}</td></tr>
            <tr><td>Online Ödeme</td><td>UBATAM portalı → Banka Hesap Bilgilerimiz → İyzico ile kredi / banka kartı</td></tr>
          </tbody>
        </table>
        <h3 style={{ fontWeight: 800, margin: '8px 0 4px' }}>4. TEKLİFİN GEÇERLİLİĞİ</h3>
        <p>Teklifimiz, teklif tarihinden itibaren 30 (otuz) takvim günü geçerlidir.</p>
      </div>

      <div className="doc-page">
        {head(3)}
        <h3 style={{ fontWeight: 800, margin: '4px 0' }}>5. ANALİZLERİN METOT ve YÖNTEMLERİ</h3>
        <table className="doc-table mb-3">
          <thead><tr><th>PARAMETRE</th><th>ANALİZ METODU</th><th>ANALİZ YÖNTEMLERİ</th></tr></thead>
          <tbody>
            {p.items.map(it => {
              const t = testOf(it.testId);
              return <tr key={it.id}><td>{it.testName}</td><td>{t?.standard || 'Kurum İçi Metot'}</td><td>{it.device}</td></tr>;
            })}
          </tbody>
        </table>

        <h3 style={{ fontWeight: 800, margin: '4px 0' }}>6. FİYAT TEKLİFİ</h3>
        <table className="doc-table mb-3">
          <thead>
            <tr><th colSpan={6} style={{ textAlign: 'center' }}>SU / ATIKSU / TEKSTİL ÖLÇÜMLERİ — 1. TESİS</th></tr>
            <tr><th style={{ width: '6%' }}>Sıra</th><th>Ölçüm Noktaları</th><th>Ölçüm Parametreleri</th><th style={{ width: '8%' }}>Adet</th><th style={{ width: '14%' }}>Birim Fiyat</th><th style={{ width: '16%' }}>Toplam Fiyat</th></tr>
          </thead>
          <tbody>
            {p.items.map((it, i) => (
              <tr key={it.id}>
                <td style={{ textAlign: 'center' }}>{i + 1}</td>
                <td>{it.customNote || it.projectCode || '-'}</td>
                <td>{it.testName}{it.discountAmount > 0 ? ` (%${Math.round(it.discountRate * 100)} iskonto)` : ''}</td>
                <td style={{ textAlign: 'center' }}>{it.quantity}</td>
                <td style={{ textAlign: 'right' }}>{fmtTL(it.unitPrice)}</td>
                <td style={{ textAlign: 'right' }}>{fmtTL(it.netPrice)}</td>
              </tr>
            ))}
            <tr><td colSpan={5} style={{ textAlign: 'right', fontWeight: 700 }}>TOPLAM</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtTL(p.subtotal - p.totalDiscount)}</td></tr>
            <tr><td colSpan={5} style={{ textAlign: 'right', fontWeight: 700 }}>KDV Dahil GENEL TOPLAM</td><td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtTL(p.grandTotal)}</td></tr>
          </tbody>
        </table>

        <h3 style={{ fontWeight: 800, margin: '4px 0' }}>7. TEKLİFİN KABULÜ</h3>
        <p>
          {tarih} tarih ve {p.proformaNo} referans numaralı {p.institution || p.customerName} adına hazırlanan 7 (yedi) maddenin yer aldığı {PAGES} sayfadan oluşan
          iş bu teklif Müşteri tarafından aşağıda belirtilen onay kısmının kaşeli ve imzalı olarak Ubatam Ölçüm ve Analiz Laboratuarı’na iletilmesini takiben sözleşme hükmü taşıyacaktır.
        </p>
        <p style={{ margin: '6px 0' }}>
          {kabul ? kabul.tarih.slice(0, 10) : '……………'} tarih ve {p.proformaNo} sayılı teklifiniz tarafımızdan uygun bulunmuştur.
        </p>
        <table className="doc-table">
          <tbody>
            <tr><td style={{ width: '22%' }}>Firma</td><td>{p.institution || p.customerName}</td><td rowSpan={4} style={{ width: '30%', textAlign: 'center', verticalAlign: 'middle' }}>
              {kabul ? (
                <div>
                  <SignatureImage src={kabul.imza} height="18mm" />
                  <div style={{ color: '#047857', fontWeight: 700, fontSize: '8.5px' }}>✓ Portal üzerinden elektronik olarak kabul edilmiştir</div>
                </div>
              ) : <span style={{ color: '#94a3b8' }}>İMZA</span>}
            </td></tr>
            <tr><td>Onaylayan</td><td>{kabul ? `${kabul.ad}${kabul.gorev ? ' — ' + kabul.gorev : ''}` : ''}</td></tr>
            <tr><td>Tarih</td><td>{kabul?.tarih || ''}</td></tr>
            <tr><td>Fiyat</td><td>{fmtTL(p.grandTotal)} (KDV dahil)</td></tr>
            <tr><td>UBATAM Onayı</td><td>{p.approvedBy || '-'} · {(p.approvedAt || '').slice(0, 16)}</td><td style={{ textAlign: 'center' }}><SignatureImage src={p.approvedSignature} height="14mm" /></td></tr>
          </tbody>
        </table>
      </div>
    </>
  );

  const side = (
    <div className="space-y-3">
      <h3 className="font-bold text-slate-900 text-sm">Teklifin Kabulü</h3>
      {kabul ? (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-1">
          <div className="flex items-center gap-1 font-bold"><ShieldCheck className="w-4 h-4" />Sözleşme kabul edildi</div>
          <div>{kabul.ad}{kabul.gorev ? ` — ${kabul.gorev}` : ''}</div>
          <div className="font-mono">{kabul.tarih}</div>
          {isCustomer && <p className="pt-1">Ödemenizi <strong>Banka Hesap Bilgilerimiz → Online Ödeme</strong> bölümünden İyzico ile yapabilirsiniz.</p>}
        </div>
      ) : isCustomer ? (
        <>
          <p className="text-slate-600">Sözleşmenin tüm sayfalarını okuduktan sonra bilgilerinizi yazıp kabul ediniz. Kabul işlemi ıslak imza yerine geçer ve kaydedilir.</p>
          <label className="block"><span className="font-semibold">Ad Soyad *</span>
            <input value={signer} onChange={(e) => setSigner(e.target.value)} className="mt-1 w-full p-2 border border-slate-300 rounded-lg" /></label>
          <label className="block"><span className="font-semibold">Görevi</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn: Kalite Müdürü" className="mt-1 w-full p-2 border border-slate-300 rounded-lg" /></label>
          <SignatureUpload onChange={(sig) => setHasSig(!!sig)} />
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
            <span>P.02-FR-02 Teklif-Sözleşme Formu'ndaki 7 maddeyi okudum, teklifi ve genel hükümleri kabul ediyorum.</span>
          </label>
          {error && <div className="p-2 rounded-lg bg-red-50 text-red-800 border border-red-200 flex gap-1"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</div>}
          <button disabled={busy} onClick={submit} className="w-full py-2 rounded-lg bg-[#00828a] hover:bg-[#006e75] text-white font-bold flex items-center justify-center gap-1 disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}Teklifi Kabul Ediyorum
          </button>
        </>
      ) : (
        <p className="text-slate-600">Müşteri bu sözleşmeyi henüz kabul etmedi.</p>
      )}
    </div>
  );

  return <DocumentModal open title={`Teklif-Sözleşme Formu (P.02-FR-02) · ${p.proformaNo}`} onClose={onClose} pages={pages} side={side} />;
};
