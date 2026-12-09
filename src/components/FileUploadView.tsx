/**
 * DOSYA YÜKLEME — Dekont, analiz formu, SDS/MSDS gibi belgelerin yüklenmesi ekranı.
 */
import React, { useState } from 'react';
import { UploadCloud, FileText, Trash2, Download, CheckCircle2, AlertCircle, File, Eye } from 'lucide-react';
import { UploadedFile } from '../types';

interface FileUploadViewProps {
  files: UploadedFile[];
  onUploadFile: (file: Omit<UploadedFile, 'id' | 'uploadedAt'>) => void;
  onDeleteFile: (id: string) => void;
}

export const FileUploadView: React.FC<FileUploadViewProps> = ({
  files,
  onUploadFile,
  onDeleteFile
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Dekont' | 'Analiz Formu' | 'SDS/MSDS' | 'Proje Belgesi' | 'Diğer'>('Dekont');
  const [relatedNo, setRelatedNo] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleSimulatedUpload = (fileName: string, size: string) => {
    onUploadFile({
      fileName,
      fileType: 'PDF',
      category: selectedCategory,
      size,
      relatedNo: relatedNo.trim() || undefined
    });
    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 4000);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      const sizeStr = (f.size / (1024 * 1024)).toFixed(1) + ' MB';
      handleSimulatedUpload(f.name, sizeStr);
    }
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-150">
      
      {/* Başlık Alanı */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-[#00828a]" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Dosya Yükleme
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Banka ödeme dekontları, kaşeli analiz talep formları, kimyasal güvenlik bilgi formları (SDS/MSDS) ve BAP/TÜBİTAK proje onay belgelerinizi sisteme yükleyebilirsiniz.
        </p>
      </div>

      {uploadSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <span className="font-bold">Dosyanız başarıyla yüklendi!</span> İlgili analiz veya proforma dosyasıyla eşleştirildi.
          </div>
        </div>
      )}

      {/* Yükleme Alanı ve Parametreler */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Dosya Kategorisi *
            </label>
            <select
              value={selectedCategory}
              onChange={(e: any) => setSelectedCategory(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
            >
              <option value="Dekont">Ödeme Dekontu</option>
              <option value="Analiz Formu">İmzalı Analiz Talep Formu</option>
              <option value="SDS/MSDS">Kimyasal Güvenlik Bilgi Formu (SDS/MSDS)</option>
              <option value="Proje Belgesi">BAP / TÜBİTAK Proje Onay Belgesi</option>
              <option value="Diğer">Diğer Teknik Şartname / Belge</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              İlişkili Proforma veya Analiz No
            </label>
            <input
              type="text"
              value={relatedNo}
              onChange={(e) => setRelatedNo(e.target.value)}
              placeholder="Örn: UBATAM-PRF-2026-XXXX veya ANL-2026-XXXX"
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
            />
          </div>
        </div>

        {/* Drag & Drop Alanı */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              const f = e.dataTransfer.files[0];
              const sizeStr = (f.size / (1024 * 1024)).toFixed(1) + ' MB';
              handleSimulatedUpload(f.name, sizeStr);
            }
          }}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
            isDragging
              ? 'border-[#00828a] bg-teal-50/50'
              : 'border-slate-300 hover:border-[#00828a] bg-slate-50/60'
          }`}
        >
          <UploadCloud className="w-12 h-12 text-[#00828a] mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">
            Dosyanızı buraya sürükleyip bırakın veya bilgisayarınızdan seçin
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Desteklenen formatlar: PDF, JPG, PNG, DOCX (Maksimum dosya boyutu: 25 MB)
          </p>

          <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#00828a] hover:bg-[#006e75] text-white font-semibold rounded-lg text-xs shadow-sm cursor-pointer transition-colors">
            <span>Dosya Seç</span>
            <input
              type="file"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </label>
        </div>

      </div>

      {/* Yüklenen Dosyalar Listesi */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">
            Yüklenmiş Belgeler ({files.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Dosya Adı</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">İlişkili No</th>
                <th className="py-3 px-4">Boyut</th>
                <th className="py-3 px-4">Yükleme Tarihi</th>
                <th className="py-3 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {files.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-xs text-slate-700">Henüz Yüklenmiş Belge Bulunmamaktadır</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Yukarıdaki alandan dekont, analiz talep formu veya SDS belgesi yükleyebilirsiniz.</p>
                  </td>
                </tr>
              )}
              {files.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50/80 transition-colors">
                  
                  {/* Dosya Adı */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 font-medium text-slate-900">
                      <File className="w-4 h-4 text-teal-700 shrink-0" />
                      <span className="truncate max-w-xs">{file.fileName}</span>
                    </div>
                  </td>

                  {/* Kategori */}
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      {file.category}
                    </span>
                  </td>

                  {/* İlişkili No */}
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                    {file.relatedNo || '-'}
                  </td>

                  {/* Boyut */}
                  <td className="py-3.5 px-4 font-mono text-slate-500 tabular-nums">
                    {file.size}
                  </td>

                  {/* Yükleme Tarihi */}
                  <td className="py-3.5 px-4 font-mono text-slate-500">
                    {file.uploadedAt}
                  </td>

                  {/* İşlemler */}
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => alert(`"${file.fileName}" belgesi güvenli şekilde açıldı.`)}
                      className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                      title="Görüntüle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteFile(file.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
