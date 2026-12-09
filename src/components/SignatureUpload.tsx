/**
 * İMZA RESMİ YÜKLEME — Kullanıcı imzasının resmini (PNG / JPG) bir kez yükler.
 * Belge imzalandığında (sözleşme kabulü, numune kabulü, proforma onayı) bu resim belgeye kopyalanır.
 * İpucu: beyaz kâğıda atılan imzanın fotoğrafı ya da e-imza görseli kullanılabilir.
 */
import React, { useEffect, useRef, useState } from 'react';
import { PenLine, Upload, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { fetchSignature, uploadSignature, deleteSignature } from '../services/api';

export const SignatureUpload: React.FC<{ onChange?: (sig: string | null) => void }> = ({ onChange }) => {
  const [sig, setSig] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  // Kayıtlı imzayı sunucudan oku
  useEffect(() => {
    fetchSignature().then(r => { if (r.success) { setSig(r.signature); onChange?.(r.signature); } });
  }, []);

  // Seçilen dosyayı base64'e çevirip sunucuya gönder (sunucu da biçim ve boyutu kontrol eder)
  const pick = (file?: File) => {
    if (!file) return;
    setError('');
    if (!['image/png', 'image/jpeg'].includes(file.type)) { setError('Sadece PNG veya JPG yükleyebilirsiniz.'); return; }
    if (file.size > 400 * 1024) { setError('İmza resmi en fazla 400 KB olabilir.'); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      setBusy(true);
      const r = await uploadSignature(String(reader.result));
      setBusy(false);
      if (!r.success) { setError(r.error || 'Yüklenemedi.'); return; }
      setSig(r.signature); onChange?.(r.signature);
    };
    reader.readAsDataURL(file);
  };

  const remove = async () => {
    setBusy(true);
    const r = await deleteSignature();
    setBusy(false);
    if (r.success) { setSig(null); onChange?.(null); }
  };

  return (
    <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-2">
      <div className="font-semibold text-slate-800 flex items-center gap-1"><PenLine className="w-4 h-4 text-[#00828a]" />İmzam</div>
      {sig ? (
        <div className="h-20 rounded border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-1">
          <img src={sig} alt="İmza" className="max-h-full max-w-full object-contain" />
        </div>
      ) : (
        <p className="text-slate-500">Henüz imza yüklemediniz. Belgelerde imzanızın görünmesi için PNG / JPG imza resminizi yükleyin.</p>
      )}
      <input ref={input} type="file" accept="image/png,image/jpeg" className="hidden" aria-label="İmza resmi seç" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="flex-1 py-1.5 rounded-lg border border-[#00828a] text-[#006e75] font-semibold flex items-center justify-center gap-1 hover:bg-teal-50 disabled:opacity-60">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}{sig ? 'Değiştir' : 'İmza Yükle'}
        </button>
        {sig && <button type="button" disabled={busy} onClick={remove} aria-label="İmzayı sil" className="px-2 rounded-lg border border-slate-300 text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>}
      </div>
      {error && <div className="p-2 rounded bg-red-50 text-red-800 border border-red-200 flex gap-1"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</div>}
    </div>
  );
};

/** Belgelerdeki imza kutusu: imza resmi varsa gösterir, yoksa boş çizgi */
export const SignatureImage: React.FC<{ src?: string | null; height?: string }> = ({ src, height = '16mm' }) =>
  src ? <img src={src} alt="İmza" style={{ height, maxWidth: '100%', objectFit: 'contain', display: 'inline-block' }} />
    : <div style={{ height, borderBottom: '1px dotted #94a3b8', width: '45mm', display: 'inline-block' }} />;
