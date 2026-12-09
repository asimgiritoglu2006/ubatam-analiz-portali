/**
 * KATEGORİ / DENEY YÖNETİMİ (memur/admin) — Yeni kategori (ör. Gıda) ve deney ekleme/silme.
 */
import React, { useState } from 'react';
import { Settings, Plus, Trash2, AlertCircle, CheckCircle2, Tag } from 'lucide-react';
import { AnalysisApplication, Category, LabTest } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface CategoryManagementViewProps {
  categories: Category[];
  tests: LabTest[];
  customTests: LabTest[];
  applications: AnalysisApplication[];
  onAddCategory: (label: string, desc: string) => Promise<string | null>; // hata mesajı döner
  onRemoveCategory: (id: string) => Promise<string | null>;
  onAddTest: (test: Omit<LabTest, 'id'>) => Promise<void>;
  onRemoveTest: (id: string) => Promise<void>;
}

export const CategoryManagementView: React.FC<CategoryManagementViewProps> = ({
  categories,
  tests,
  customTests,
  applications,
  onAddCategory,
  onRemoveCategory,
  onAddTest,
  onRemoveTest
}) => {
  // Yeni kategori formu
  const [catLabel, setCatLabel] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catMsg, setCatMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Yeni deney formu
  const [testCategory, setTestCategory] = useState<string>(categories[0]?.id || '');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [device, setDevice] = useState('');
  const [unit, setUnit] = useState('Numune Adedi');
  const [price, setPrice] = useState('');
  const [standard, setStandard] = useState('');
  const [description, setDescription] = useState('');
  const [testMsg, setTestMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = await onAddCategory(catLabel, catDesc);
    if (err) {
      setCatMsg({ type: 'err', text: err });
      return;
    }
    setCatMsg({ type: 'ok', text: `"${catLabel.trim()}" kategorisi eklendi. Menüde ve başvuru ekranlarında görünecektir.` });
    setCatLabel('');
    setCatDesc('');
  };

  const handleRemoveCategory = async (c: Category) => {
    if (!window.confirm(`"${c.label}" kategorisi silinsin mi?`)) return;
    const err = await onRemoveCategory(c.id);
    setCatMsg(err ? { type: 'err', text: err } : { type: 'ok', text: `"${c.label}" kategorisi silindi.` });
  };

  const handleAddTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(price.replace(',', '.'));
    if (!testCategory) return setTestMsg({ type: 'err', text: 'Lütfen bir kategori seçiniz.' });
    if (!name.trim() || !device.trim()) return setTestMsg({ type: 'err', text: 'Deney adı ve cihaz adı zorunludur.' });
    if (!(priceNum >= 0) || Number.isNaN(priceNum)) return setTestMsg({ type: 'err', text: 'Geçerli bir birim fiyat giriniz.' });

    try { await onAddTest({
      code: code.trim() || 'YENİ-' + Math.floor(100 + Math.random() * 900),
      name: name.trim(),
      category: testCategory,
      device: device.trim(),
      unit,
      price: priceNum,
      discountEligible: false,
      duration: '',
      standard: standard.trim() || undefined,
      description: description.trim() || name.trim()
    });
    } catch (e) { setTestMsg({ type: 'err', text: String(e) }); return; }
    setTestMsg({ type: 'ok', text: `"${name.trim()}" deneyi eklendi.` });
    setCode(''); setName(''); setDevice(''); setPrice(''); setStandard(''); setDescription('');
  };

  const Msg: React.FC<{ m: { type: 'ok' | 'err'; text: string } | null }> = ({ m }) =>
    m ? (
      <div className={`p-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${m.type === 'ok' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-red-50 border-red-300 text-red-800'}`}>
        {m.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
        <span>{m.text}</span>
      </div>
    ) : null;

  const inputCls = 'w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#00828a]';

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">

      {/* Başlık */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#00828a]" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Kategori ve Deney Yönetimi</h1>
          <span className="text-xs bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-300">Memur</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Tekstil, Kimyasal, Su / atıksu ve Deri kategorilerine ek olarak yeni kategoriler ve bu kategorilere ait deneyler ekleyebilirsiniz.
          Eklenenler soldaki menüde, başvuru, fiyat listesi, proforma ve istatistik ekranlarında otomatik görünür.
          Kategoriler ve deneyler Wamp MySQL veritabanında saklanır.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Kategoriler */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900">Kategoriler ({categories.length})</h3>

          <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {categories.map(c => {
              const testCount = tests.filter(t => t.category === c.id).length;
              const appCount = applications.filter(a => a.category === c.id).length;
              return (
                <li key={c.id} className="p-3 flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 shrink-0"><CategoryIcon id={c.id} /></div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        {c.label}
                        {c.custom ? (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 font-bold">YENİ</span>
                        ) : (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-bold">YERLEŞİK</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">{testCount} deney · {appCount} başvuru</div>
                    </div>
                  </div>
                  {c.custom && (
                    <button
                      onClick={() => handleRemoveCategory(c)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                      title="Kategoriyi sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <form onSubmit={handleAddCategory} className="space-y-3 pt-2 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5"><Tag className="w-4 h-4 text-[#00828a]" /> Yeni Kategori Ekle</h4>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kategori Adı *</label>
              <input type="text" value={catLabel} onChange={(e) => setCatLabel(e.target.value)} placeholder="Örn: Gıda, Çevre, Seramik" className={inputCls} />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kısa Açıklama</label>
              <input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Örn: Sadece gıda analizleri" className={inputCls} />
            </div>
            <Msg m={catMsg} />
            <button type="submit" className="px-4 py-2 bg-[#00828a] hover:bg-[#006e75] text-white rounded-lg font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Kategori Ekle
            </button>
          </form>
        </div>

        {/* Yeni deney */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900">Kategoriye Deney Ekle</h3>
          <form onSubmit={handleAddTest} className="space-y-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kategori *</label>
              <select value={testCategory} onChange={(e) => setTestCategory(e.target.value)} className={inputCls}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deney Kodu</label>
                <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Örn: GDA-101" className={inputCls} />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Birim Fiyat (TL) *</label>
                <input type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Örn: 750" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Deney / Analiz Adı *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cihaz *</label>
              <input type="text" value={device} onChange={(e) => setDevice(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fiyatlandırma Birimi</label>
                <select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputCls}>
                  <option value="Numune Adedi">Numune Adedi</option>
                  <option value="Saat">Saat</option>
                  <option value="Adet">Adet</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Standart (varsa)</label>
              <input type="text" value={standard} onChange={(e) => setStandard(e.target.value)} placeholder="Örn: TS EN ISO 17025" className={inputCls} />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Açıklama</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
            </div>
            <Msg m={testMsg} />
            <button type="submit" className="px-4 py-2 bg-[#00828a] hover:bg-[#006e75] text-white rounded-lg font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Deney Ekle
            </button>
          </form>
        </div>
      </div>

      {/* Sonradan eklenen deneyler */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Sonradan Eklenen Deneyler ({customTests.length})</h3>
        </div>
        {customTests.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">Henüz yeni deney eklenmedi.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Kod</th>
                  <th className="py-2.5 px-4">Deney</th>
                  <th className="py-2.5 px-4">Kategori</th>
                  <th className="py-2.5 px-4">Cihaz</th>
                  <th className="py-2.5 px-4 text-right">Fiyat</th>
                  <th className="py-2.5 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customTests.map(t => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-4 font-mono">{t.code}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{t.name}</td>
                    <td className="py-2.5 px-4">{categories.find(c => c.id === t.category)?.label || t.category}</td>
                    <td className="py-2.5 px-4 text-slate-600">{t.device}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{t.price.toLocaleString('tr-TR')} TL</td>
                    <td className="py-2.5 px-4 text-right">
                      <button onClick={() => onRemoveTest(t.id).catch(e => setTestMsg({ type: 'err', text: String(e) }))} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50" title="Deneyi sil">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
