/**
 * MÜŞTERİ MEMNUNİYETİ ANKETİ — UBATAM'ın resmî P.04-FR.01 formu.
 * Müşteri: 5 bölümde 15 soruyu "Çok iyi … Çok kötü" ölçeğiyle cevaplar.
 * Memur/Admin: tüm anketleri, bölüm ortalamalarını görür ve "DF açıldı mı / DF No" bölümünü doldurur.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, Loader2, CheckCircle2, AlertTriangle, FileText, Star } from 'lucide-react';
import { SatisfactionSurvey, SurveyScore } from '../types';
import { fetchSurveys, submitSurvey, saveSurveyLab } from '../services/api';
import { DocHeader, DocumentModal } from './OfficialDocument';

// Resmî P.04-FR.01 formundaki 5 bölüm ve 15 soru
export const SURVEY_SECTIONS: { title: string; questions: string[] }[] = [
  { title: 'Müşteri Hizmetleri', questions: [
    'İlgili kişiye rahatlıkla ulaşabildiniz mi?',
    'İletişimde bulunduğunuz Numune Kabul, Kalite ve Teknik Birimi personelinin davranışları yeterli miydi?',
    'Sorularınıza tatmin edici cevaplar alabildiniz mi?',
    'Bilgilendirme ve iletişim seviyesi yeterli mi?'
  ] },
  { title: 'Teklif / Sözleşme', questions: [
    'Teklif/Sözleşme tarafınıza zamanında ulaştırıldı mı?',
    'Teklif/Sözleşmede fiyat yeterince açık ve anlaşılır mı?',
    'Teklif/Sözleşmede verilen hizmetler yeterince açık mı?'
  ] },
  { title: 'Ölçüm ve Numune Alım İşlemleri', questions: [
    'Numune kabul işlemleri kolaylıkla gerçekleştirildi mi?',
    'Numune alımı planlanan şekilde gerçekleştirildi mi?'
  ] },
  { title: 'Analiz İşlemleri', questions: [
    'Deney kapsamımız sizin için yeterli mi?',
    'Aldığınız deney hizmeti taahhüt edilen sürede gerçekleşti mi?',
    'Deney hizmetinin sonuçları güvenilir mi?'
  ] },
  { title: 'Raporlama', questions: [
    'Raporlar zamanında tarafınıza ulaştı mı?',
    'Rapordaki bilgiler yeterince açık ve anlaşılır mı?',
    'Rapordaki bilgiler talebe uygun mu?'
  ] }
];
const QUESTIONS = SURVEY_SECTIONS.flatMap(s => s.questions);
// Değerlendirme ölçeği: ortalama hesaplamak için Çok iyi = 5 … Çok kötü = 1
export const SCORES: { key: SurveyScore; label: string; value: number }[] = [
  { key: 'COK_IYI', label: 'Çok iyi', value: 5 },
  { key: 'IYI', label: 'İyi', value: 4 },
  { key: 'ORTA', label: 'Orta', value: 3 },
  { key: 'KOTU', label: 'Kötü', value: 2 },
  { key: 'COK_KOTU', label: 'Çok kötü', value: 1 }
];
const scoreValue = (s: SurveyScore) => SCORES.find(x => x.key === s)?.value || 0;
const avg = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);

/** Basılı P.04-FR.01 formu */
const SurveyDocument: React.FC<{ s: SatisfactionSurvey }> = ({ s }) => {
  let q = 0;
  return (
    <div className="doc-page">
      <DocHeader code="P.04-FR.01" title="MÜŞTERİ MEMNUNİYETİ ÖLÇME VE DEĞERLENDİRME FORMU" page={1} pages={1} />
      <p style={{ marginBottom: '6px' }}>Sayın İlgili, Size daha iyi hizmet verebilmek ve de hizmet kalitesini geliştirebilmek açısından aşağıdaki anket sorularında ilgili yerleri cevaplayarak ubatam.kalite@usak.edu.tr e-mail adresi aracılığıyla tarafımıza göndermenizi rica ederiz.</p>
      <table className="doc-table mb-2">
        <tbody>
          <tr><td style={{ width: '18%' }}>Müşteri Adı</td><td>{s.customerName}</td><td style={{ width: '12%' }}>Tarih</td><td style={{ width: '18%' }}>{s.createdAt.slice(0, 10)}</td></tr>
          <tr><td>Adresi</td><td colSpan={3}>{s.address || '-'}</td></tr>
          <tr><td>Tel</td><td>{s.phone || '-'}</td><td>Faks</td><td>{s.fax || '-'}</td></tr>
          <tr><td>E-mail</td><td colSpan={3}>{s.email}{s.relatedNo ? ` · İlgili No: ${s.relatedNo}` : ''}</td></tr>
        </tbody>
      </table>
      <table className="doc-table mb-2" style={{ fontSize: '9px' }}>
        <thead>
          <tr><th rowSpan={2}>SORULAR</th><th colSpan={5} style={{ textAlign: 'center' }}>DEĞERLENDİRMELER</th></tr>
          <tr>{SCORES.map(x => <th key={x.key} style={{ width: '8%', textAlign: 'center' }}>{x.label}</th>)}</tr>
        </thead>
        <tbody>
          {SURVEY_SECTIONS.map(sec => (
            <React.Fragment key={sec.title}>
              <tr><td colSpan={6} style={{ fontWeight: 700, background: '#f8fafc' }}>{sec.title}:</td></tr>
              {sec.questions.map(question => {
                const ans = s.answers[q++];
                return (
                  <tr key={question}>
                    <td>{question}</td>
                    {SCORES.map(x => <td key={x.key} style={{ textAlign: 'center' }}>{ans === x.key ? '✕' : ''}</td>)}
                  </tr>
                );
              })}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <table className="doc-table mb-2"><tbody><tr><td style={{ width: '24%', fontWeight: 700 }}>Görüş ve Önerileriniz</td><td style={{ height: '18mm' }}>{s.comments}</td></tr></tbody></table>
      <table className="doc-table">
        <tbody>
          <tr><th colSpan={4}>Bu bölüm Ubatam Ölçüm ve Analiz Laboratuvarı tarafından doldurulacaktır.</th></tr>
          <tr>
            <td style={{ width: '22%' }}>DF Açıldı mı?</td>
            <td>{s.lab ? (s.lab.dfOpened ? '☒ Evet  ☐ Hayır' : '☐ Evet  ☒ Hayır') : '☐ Evet  ☐ Hayır'}</td>
            <td style={{ width: '14%' }}>Tarih</td><td style={{ width: '20%' }}>{s.lab?.date || ''}</td>
          </tr>
          <tr><td>DF No</td><td>{s.lab?.dfNo || ''}</td><td>Kalite Yöneticisi</td><td>{s.lab?.qualityManager || ''}</td></tr>
        </tbody>
      </table>
    </div>
  );
};

export const SatisfactionSurveyView: React.FC<{ isOfficer: boolean; defaultName: string; defaultEmail: string }> = ({ isOfficer, defaultName, defaultEmail }) => {
  const [list, setList] = useState<SatisfactionSurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<(SurveyScore | null)[]>(QUESTIONS.map(() => null));
  const [info, setInfo] = useState({ customerName: defaultName, address: '', phone: '', fax: '', email: defaultEmail, relatedNo: '', comments: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [docSurvey, setDocSurvey] = useState<SatisfactionSurvey | null>(null);
  const [labEdit, setLabEdit] = useState<Record<number, { dfOpened: boolean; dfNo: string }>>({});

  const load = async () => {
    setLoading(true);
    const res = await fetchSurveys();
    if (res.success) setList(res.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  // Memur ekranı için soru, bölüm ve genel ortalamalar
  const stats = useMemo(() => {
    const perQ = QUESTIONS.map((_, i) => avg(list.map(s => scoreValue(s.answers[i])).filter(Boolean)));
    let idx = 0;
    const perSection = SURVEY_SECTIONS.map(sec => {
      const vals = sec.questions.map(() => perQ[idx++]);
      return { title: sec.title, value: avg(vals.filter(Boolean)) };
    });
    const overall = avg(list.flatMap(s => s.answers.map(scoreValue)));
    return { perSection, overall };
  }, [list]);

  // Anket gönderimi: boş soru varsa uyarı verilir
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (answers.some(a => !a)) { setMsg({ ok: false, text: `Lütfen tüm soruları cevaplayınız (${answers.filter(a => !a).length} soru boş).` }); return; }
    setBusy(true); setMsg(null);
    const res = await submitSurvey({ ...info, answers });
    setBusy(false);
    if (!res.success) { setMsg({ ok: false, text: res.error || 'Gönderilemedi.' }); return; }
    setMsg({ ok: true, text: 'Anketiniz UBATAM Kalite Birimine iletildi. Teşekkür ederiz!' });
    setAnswers(QUESTIONS.map(() => null));
    setInfo(i => ({ ...i, comments: '', relatedNo: '' }));
    load();
  };

  // "Bu bölüm laboratuvar tarafından doldurulacaktır": DF açıldı mı, DF No (kalite yöneticisi olarak kaydedilir)
  const saveLab = async (s: SatisfactionSurvey) => {
    const v = labEdit[s.id] || { dfOpened: s.lab?.dfOpened || false, dfNo: s.lab?.dfNo || '' };
    const res = await saveSurveyLab(s.id, v.dfOpened, v.dfNo);
    if (!res.success) { alertMsg(res.error || 'Kaydedilemedi.'); return; }
    setList(list.map(x => x.id === s.id ? { ...x, lab: res.lab } : x));
  };
  const alertMsg = (t: string) => setMsg({ ok: false, text: t });

  const input = 'w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs';
  let qi = 0;

  return (
    <div className="space-y-4">
      {msg && (
        <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${msg.ok ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-800'}`}>
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}{msg.text}
        </div>
      )}

      {isOfficer ? (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-bold text-slate-900 flex items-center gap-2"><ClipboardCheck className="w-5 h-5 text-[#00828a]" />Müşteri Memnuniyeti Sonuçları (P.04-FR.01)</h2>
            <span className="text-xs text-slate-500">{list.length} anket</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            <div className="p-3 rounded-lg bg-[#00828a] text-white text-center">
              <div className="text-2xl font-bold">{stats.overall ? stats.overall.toFixed(2) : '-'}</div>
              <div className="text-[10px]">Genel ortalama / 5</div>
            </div>
            {stats.perSection.map(s => (
              <div key={s.title} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <div className="text-lg font-bold text-slate-900">{s.value ? s.value.toFixed(2) : '-'}</div>
                <div className="text-[10px] text-slate-500">{s.title}</div>
              </div>
            ))}
          </div>
          {loading ? <p className="text-xs text-slate-500">Yükleniyor…</p> : list.length === 0 ? <p className="text-xs text-slate-500">Henüz anket doldurulmadı.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 text-left">
                  <tr><th className="p-2">Tarih</th><th className="p-2">Müşteri</th><th className="p-2">Ortalama</th><th className="p-2">Görüş</th><th className="p-2">DF açıldı mı / DF No</th><th className="p-2"></th></tr>
                </thead>
                <tbody>
                  {list.map(s => {
                    const a = avg(s.answers.map(scoreValue));
                    const v = labEdit[s.id] || { dfOpened: s.lab?.dfOpened || false, dfNo: s.lab?.dfNo || '' };
                    return (
                      <tr key={s.id} className="border-t border-slate-100 align-top">
                        <td className="p-2 font-mono whitespace-nowrap">{s.createdAt.slice(0, 16)}</td>
                        <td className="p-2"><div className="font-semibold">{s.customerName}</div><div className="text-slate-500">{s.email}</div></td>
                        <td className="p-2"><span className={`inline-flex items-center gap-1 font-bold ${a >= 4 ? 'text-emerald-700' : a >= 3 ? 'text-amber-700' : 'text-red-700'}`}><Star className="w-3.5 h-3.5" />{a.toFixed(2)}</span></td>
                        <td className="p-2 max-w-[260px] text-slate-600">{s.comments || '-'}</td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1"><input type="checkbox" checked={v.dfOpened} onChange={(e) => setLabEdit({ ...labEdit, [s.id]: { ...v, dfOpened: e.target.checked } })} />Evet</label>
                            <input aria-label="DF No" value={v.dfNo} disabled={!v.dfOpened} onChange={(e) => setLabEdit({ ...labEdit, [s.id]: { ...v, dfNo: e.target.value } })} placeholder="DF No" className="w-24 p-1 border border-slate-300 rounded disabled:opacity-50" />
                            <button onClick={() => saveLab(s)} className="px-2 py-1 rounded bg-slate-900 text-white font-semibold">Kaydet</button>
                          </div>
                          {s.lab && <div className="text-[10px] text-slate-500 mt-1">{s.lab.qualityManager} · {s.lab.date}</div>}
                        </td>
                        <td className="p-2"><button onClick={() => setDocSurvey(s)} className="px-2 py-1 rounded border border-slate-300 flex items-center gap-1 whitespace-nowrap"><FileText className="w-3.5 h-3.5" />Form</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 text-xs">
          <div>
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2"><ClipboardCheck className="w-5 h-5 text-[#00828a]" />Müşteri Memnuniyeti Ölçme ve Değerlendirme Formu</h2>
            <p className="text-slate-500 mt-1">P.04-FR.01 · Size daha iyi hizmet verebilmek ve hizmet kalitesini geliştirebilmek için lütfen aşağıdaki soruları cevaplayınız.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label>Müşteri Adı<input className={input} value={info.customerName} onChange={(e) => setInfo({ ...info, customerName: e.target.value })} /></label>
            <label>E-mail<input className={input} type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} /></label>
            <label>İlgili analiz / proforma no<input className={input} value={info.relatedNo} onChange={(e) => setInfo({ ...info, relatedNo: e.target.value })} placeholder="İsteğe bağlı" /></label>
            <label className="sm:col-span-3">Adresi<input className={input} value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} /></label>
            <label>Tel<input className={input} type="tel" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} /></label>
            <label>Faks<input className={input} value={info.fax} onChange={(e) => setInfo({ ...info, fax: e.target.value })} /></label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px]">
              <thead className="bg-slate-50 text-slate-600">
                <tr><th className="p-2 text-left">Sorular</th>{SCORES.map(s => <th key={s.key} className="p-2 w-16 text-center">{s.label}</th>)}</tr>
              </thead>
              <tbody>
                {SURVEY_SECTIONS.map(sec => (
                  <React.Fragment key={sec.title}>
                    <tr className="bg-teal-50/60"><td colSpan={6} className="p-2 font-bold text-[#006e75]">{sec.title}</td></tr>
                    {sec.questions.map(question => {
                      const i = qi++;
                      return (
                        <tr key={question} className={`border-t border-slate-100 ${answers[i] ? '' : 'bg-amber-50/30'}`}>
                          <td className="p-2 text-slate-700">{question}</td>
                          {SCORES.map(s => (
                            <td key={s.key} className="p-2 text-center">
                              <input type="radio" aria-label={`${question} — ${s.label}`} name={`q${i}`} checked={answers[i] === s.key} onChange={() => setAnswers(answers.map((a, j) => j === i ? s.key : a))} />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <label className="block">Görüş ve Önerileriniz
            <textarea rows={3} className={input} value={info.comments} onChange={(e) => setInfo({ ...info, comments: e.target.value })} />
          </label>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-slate-500">{answers.filter(Boolean).length} / {QUESTIONS.length} soru cevaplandı</span>
            <button disabled={busy} className="px-5 py-2 rounded-lg bg-[#00828a] hover:bg-[#006e75] text-white font-bold flex items-center gap-1 disabled:opacity-60">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}Anketi Gönder
            </button>
          </div>
          {list.length > 0 && (
            <div className="pt-3 border-t border-slate-200">
              <p className="font-semibold text-slate-700 mb-1">Gönderdiğiniz anketler</p>
              {list.map(s => (
                <button type="button" key={s.id} onClick={() => setDocSurvey(s)} className="mr-2 mb-1 px-2 py-1 rounded border border-slate-300 inline-flex items-center gap-1"><FileText className="w-3.5 h-3.5" />{s.createdAt.slice(0, 10)}</button>
              ))}
            </div>
          )}
        </form>
      )}

      <DocumentModal open={!!docSurvey} title="Müşteri Memnuniyeti Formu (P.04-FR.01)" onClose={() => setDocSurvey(null)} pages={docSurvey ? <SurveyDocument s={docSurvey} /> : null} />
    </div>
  );
};
