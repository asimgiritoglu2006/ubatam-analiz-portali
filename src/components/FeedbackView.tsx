/**
 * İSTEK / ŞİKAYET / GERİ BİLDİRİM — Müşterinin serbest metinle görüş bildirdiği form.
 */
import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, Clock, HelpCircle, AlertCircle } from 'lucide-react';
import { FeedbackMessage } from '../types';

interface FeedbackViewProps {
  feedbackList: FeedbackMessage[];
  onSubmitFeedback: (content: string, type: 'İstek' | 'Şikayet' | 'Geri Bildirim') => void;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({
  feedbackList,
  onSubmitFeedback
}) => {
  const [content, setContent] = useState('');
  const [type, setType] = useState<'İstek' | 'Şikayet' | 'Geri Bildirim'>('Geri Bildirim');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    onSubmitFeedback(content.trim(), type);
    setContent('');
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 5000);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#00828a]" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            İstek / Şikayet / Geri Bildirim
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          UBATAM laboratuvar hizmetlerimiz, analiz süreçleri, cihaz randevuları ve önerilerinizle ilgili görüşlerinizi doğrudan yönetimimize iletebilirsiniz.
        </p>
      </div>

      {/* Başarı Bildirimi */}
      {isSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <span className="font-bold">Mesajınız başarıyla iletildi!</span> UBATAM Laboratuvar Koordinatörlüğü tarafından en kısa sürede incelenecektir.
          </div>
        </div>
      )}

      {/* 1 Adet Kutu (Box) ve Gönder Seçeneği (PDF Sayfa 6 Kuralı Birebir!) */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Bildirim Türü Seçimi */}
          <div className="flex items-center gap-4 text-xs">
            <span className="font-semibold text-slate-700">Bildirim Türü:</span>
            <div className="flex items-center gap-3">
              {(['Geri Bildirim', 'İstek', 'Şikayet'] as const).map((t) => (
                <label key={t} className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                  <input
                    type="radio"
                    name="feedbackType"
                    checked={type === t}
                    onChange={() => setType(t)}
                    className="text-[#00828a] focus:ring-[#00828a]"
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 1 ADET TEXTAREA (BOX) */}
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-2">
              Görüş, İstek veya Şikayetinizi Yazınız *
            </label>
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Laboratuvar analiz süreçleri, sonuç raporları, cihaz randevuları veya sistemle ilgili her türlü geri bildiriminizi buraya yazabilirsiniz..."
              className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00828a] focus:border-transparent transition-all placeholder-slate-400"
            />
          </div>

          {/* GÖNDER BUTONU */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-400">
              Gönderilen bildirimler doğrudan laboratuvar yöneticisi onay paneline düşmektedir.
            </span>
            <button
              type="submit"
              disabled={!content.trim()}
              className="px-6 py-2.5 bg-[#00828a] hover:bg-[#006e75] disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Gönder</span>
            </button>
          </div>

        </form>

      </div>

      {/* Gönderilen Bildirimlerin Geçmişi */}
      {feedbackList.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Önceki Bildirimleriniz ve Cevaplar
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            {feedbackList.map((item) => (
              <div key={item.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-300">
                      {item.type}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">
                      {item.createdAt}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    item.status === 'Cevaplandı'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {item.status}
                  </span>
                </div>

                <p className="text-slate-800 font-medium">
                  {item.content}
                </p>

                {item.reply && (
                  <div className="p-3 bg-teal-50/60 border border-teal-200 rounded-lg text-teal-950 mt-2">
                    <span className="font-bold text-[11px] block text-[#006e75] mb-0.5">
                      UBATAM Laboratuvar Yönetimi Yanıtı:
                    </span>
                    <p className="text-[11px] leading-relaxed">
                      {item.reply}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
