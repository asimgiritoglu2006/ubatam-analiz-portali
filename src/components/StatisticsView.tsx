/**
 * ANALİZ İSTATİSTİKLERİ — Seçilen yıldaki toplam analiz, kategoriye göre dağılım ve aylık grafik.
 */
import React, { useMemo, useState } from 'react';
import { BarChart3, FlaskConical, CheckCircle2, Layers, Calendar } from 'lucide-react';
import { AnalysisApplication, Category, LabTest } from '../types';
import { getCategoryLabel, resolveAppCategory } from '../utils/categories';

interface StatisticsViewProps {
  applications: AnalysisApplication[];
  categories: Category[];
  tests: LabTest[];
  onOpenAnalysisDetail: (app: AnalysisApplication) => void;
}

const COLORS = ['#00828a', '#f59e0b', '#6366f1', '#ef4444', '#10b981', '#ec4899', '#0ea5e9', '#84cc16', '#8b5cf6', '#f97316'];
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const STATUS_LABELS: Record<string, string> = {
  BASVURU: 'Başvuru Aşaması',
  KABUL_EDILDI: 'Kabul Edildi',
  TEST_ASAMASINDA: 'Test Aşamasında',
  TAMAMLANDI: 'Tamamlandı'
};

const getYear = (app: AnalysisApplication): number => parseInt((app.createdAt || '').slice(0, 4), 10);
const getMonth = (app: AnalysisApplication): number => parseInt((app.createdAt || '').slice(5, 7), 10) - 1;

export const StatisticsView: React.FC<StatisticsViewProps> = ({
  applications,
  categories,
  tests,
  onOpenAnalysisDetail
}) => {
  const [year, setYear] = useState<number>(2026);
  const [selectedCat, setSelectedCat] = useState<string>('ALL');

  const years = useMemo(() => {
    const set = new Set<number>([2026]);
    applications.forEach(a => {
      const y = getYear(a);
      if (!Number.isNaN(y)) set.add(y);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [applications]);

  const yearApps = useMemo(
    () => applications.filter(a => getYear(a) === year),
    [applications, year]
  );

  // Her başvuruyu kategorisiyle eşle
  const withCat = useMemo(
    () => yearApps.map(a => ({ app: a, cat: resolveAppCategory(a, tests) })),
    [yearApps, tests]
  );

  // Kategori listesi: tanımlı kategoriler + verideki bilinmeyen kategoriler
  const catList = useMemo(() => {
    const list = categories.map(c => ({ id: c.id, label: c.label }));
    withCat.forEach(({ cat }) => {
      if (!list.some(c => c.id === cat)) list.push({ id: cat, label: getCategoryLabel(categories, cat) });
    });
    return list;
  }, [categories, withCat]);

  const catStats = useMemo(
    () =>
      catList.map((c, i) => {
        const rows = withCat.filter(x => x.cat === c.id).map(x => x.app);
        return {
          ...c,
          color: COLORS[i % COLORS.length],
          count: rows.length,
          samples: rows.reduce((sum, a) => sum + (a.sampleCount || 0), 0),
          completed: rows.filter(a => a.status === 'TAMAMLANDI').length,
          rows
        };
      }),
    [catList, withCat]
  );

  const total = yearApps.length;
  const totalSamples = yearApps.reduce((sum, a) => sum + (a.sampleCount || 0), 0);
  const totalCompleted = yearApps.filter(a => a.status === 'TAMAMLANDI').length;
  const maxCat = Math.max(1, ...catStats.map(c => c.count));

  const monthly = useMemo(() => {
    const arr = new Array(12).fill(0) as number[];
    yearApps.forEach(a => {
      const m = getMonth(a);
      if (m >= 0 && m < 12) arr[m] += 1;
    });
    return arr;
  }, [yearApps]);
  const maxMonth = Math.max(1, ...monthly);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    yearApps.forEach(a => {
      map[a.status] = (map[a.status] || 0) + 1;
    });
    return map;
  }, [yearApps]);

  // Halka (donut) grafik dilimleri
  let cumulative = 0;
  const donutSlices = catStats
    .filter(c => c.count > 0)
    .map(c => {
      const pct = total > 0 ? (c.count / total) * 100 : 0;
      const slice = { ...c, pct, offset: cumulative };
      cumulative += pct;
      return slice;
    });

  const visibleCats = selectedCat === 'ALL' ? catStats.filter(c => c.count > 0) : catStats.filter(c => c.id === selectedCat);

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">

      {/* Başlık */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#00828a]" />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">{year} Yılı Analiz İstatistikleri</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Yıl içinde gerçekleştirilen toplam analiz sayısı, kategorilere göre dağılım ve aylık grafikler.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Calendar className="w-4 h-4 text-slate-500" />
          <span className="font-semibold text-slate-600">Yıl:</span>
          <select
            value={year}
            onChange={(e) => { setYear(parseInt(e.target.value, 10)); setSelectedCat('ALL'); }}
            className="p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
          >
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Toplam Analiz ({year})</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center"><FlaskConical className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">{total}</span>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Toplam Numune</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><Layers className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">{totalSamples}</span>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Tamamlanan</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">{totalCompleted}</span>
          <span className="text-xs text-slate-500 ml-2">/ {total}</span>
        </div>
      </div>

      {total === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-700">{year} yılına ait analiz kaydı bulunmuyor</h4>
          <p className="text-xs text-slate-500 mt-1">Analiz başvurusu oluşturuldukça istatistikler burada görünecektir.</p>
        </div>
      ) : (
        <>
          {/* Grafikler: Kategori çubuk grafiği + Halka grafik */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

            {/* Kategoriye göre analiz sayısı (yatay çubuk) */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-4">Kategoriye Göre Analiz Sayısı</h3>
              <div className="space-y-3">
                {catStats.map(c => (
                  <div key={c.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700">{c.label}</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">{c.count}</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${(c.count / maxCat) * 100}%`, backgroundColor: c.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Kategori dağılımı (halka grafik) */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-4">Kategori Dağılımı (%)</h3>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <svg viewBox="0 0 40 40" className="w-40 h-40 shrink-0 -rotate-90">
                  <circle cx="20" cy="20" r="16" fill="none" stroke="#f1f5f9" strokeWidth="7" />
                  {donutSlices.map(s => (
                    <circle
                      key={s.id}
                      cx="20"
                      cy="20"
                      r="16"
                      fill="none"
                      stroke={s.color}
                      strokeWidth="7"
                      pathLength={100}
                      strokeDasharray={`${s.pct} ${100 - s.pct}`}
                      strokeDashoffset={-s.offset}
                    />
                  ))}
                </svg>
                <ul className="space-y-1.5 text-xs w-full">
                  {donutSlices.map(s => (
                    <li key={s.id} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-slate-700">
                        <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
                        {s.label}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        %{s.pct.toFixed(1)} ({s.count})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Aylık dağılım (sütun grafik) */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Aylara Göre Analiz Sayısı ({year})</h3>
            <svg viewBox="0 0 480 170" className="w-full h-auto">
              {[0, 0.25, 0.5, 0.75, 1].map(f => (
                <line key={f} x1="28" x2="476" y1={140 - f * 120} y2={140 - f * 120} stroke="#e2e8f0" strokeWidth="0.6" />
              ))}
              <text x="22" y="143" textAnchor="end" fontSize="8" fill="#64748b">0</text>
              <text x="22" y="23" textAnchor="end" fontSize="8" fill="#64748b">{maxMonth}</text>
              {monthly.map((v, i) => {
                const h = (v / maxMonth) * 120;
                const x = 34 + i * 37;
                return (
                  <g key={i}>
                    <rect x={x} y={140 - h} width="24" height={h} rx="3" fill="#00828a" opacity={v > 0 ? 1 : 0.15} />
                    {v > 0 && (
                      <text x={x + 12} y={140 - h - 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">{v}</text>
                    )}
                    <text x={x + 12} y="157" textAnchor="middle" fontSize="8.5" fill="#64748b">{MONTHS[i]}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Durum dağılımı */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-3">İşlem Durumuna Göre</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {Object.keys(STATUS_LABELS).map(k => (
                <div key={k} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="text-slate-500">{STATUS_LABELS[k]}</div>
                  <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">{statusCounts[k] || 0}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Kategorilere göre ayrı ayrı analiz listeleri */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Kategorilere Göre Analiz Listesi</h3>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => setSelectedCat('ALL')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${selectedCat === 'ALL' ? 'bg-[#00828a] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  Tümü ({total})
                </button>
                {catStats.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCat(c.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${selectedCat === c.id ? 'bg-[#00828a] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {c.label} ({c.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {visibleCats.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500">Bu kategoride {year} yılına ait analiz bulunmuyor.</div>
              )}
              {visibleCats.map(c => (
                <div key={c.id}>
                  <div className="px-4 py-2.5 bg-slate-50 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-bold text-slate-800">
                      <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: c.color }} />
                      {c.label}
                    </span>
                    <span className="text-slate-500">
                      <strong className="text-slate-900">{c.count}</strong> analiz · <strong className="text-slate-900">{c.samples}</strong> numune · <strong className="text-slate-900">{c.completed}</strong> tamamlandı
                    </span>
                  </div>
                  {c.rows.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[11px] text-slate-500 uppercase tracking-wider border-b border-slate-100">
                          <tr>
                            <th className="py-2 px-4">Analiz No</th>
                            <th className="py-2 px-4">Deney</th>
                            <th className="py-2 px-4">Numune</th>
                            <th className="py-2 px-4">Tarih</th>
                            <th className="py-2 px-4">Durum</th>
                            <th className="py-2 px-4 text-right"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {c.rows.map(app => (
                            <tr key={app.id} className="hover:bg-slate-50/80">
                              <td className="py-2.5 px-4 font-mono font-semibold text-slate-800">{app.applicationNo}</td>
                              <td className="py-2.5 px-4 text-slate-800">{app.testName}</td>
                              <td className="py-2.5 px-4 font-mono tabular-nums">{app.sampleCount}</td>
                              <td className="py-2.5 px-4 font-mono text-slate-500">{app.createdAt.split(' ')[0]}</td>
                              <td className="py-2.5 px-4">{STATUS_LABELS[app.status] || app.status}</td>
                              <td className="py-2.5 px-4 text-right">
                                <button
                                  onClick={() => onOpenAnalysisDetail(app)}
                                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors"
                                >
                                  Detay
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
