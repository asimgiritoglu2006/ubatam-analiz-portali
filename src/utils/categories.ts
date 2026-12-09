/**
 * KATEGORİ YARDIMCILARI — Kategori adı bulma, Türkçe adı id'ye çevirme (slug) ve başvurunun kategorisini tespit etme.
 */
import { Category, CategoryKey, LabTest } from '../types';

// Kategori id'sinden görünen adı bulur (bilinmiyorsa id'yi okunur hale getirir)
export const getCategoryLabel = (categories: Category[], id: CategoryKey): string => {
  const found = categories.find(c => c.id === id);
  if (found) return found.label;
  return id.replace(/_/g, ' / ');
};

// "Su Arıtma" -> "su_aritma" (Türkçe karakterleri sadeleştirir)
export const slugifyCategory = (label: string): string => {
  const map: Record<string, string> = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'Ç': 'c', 'Ğ': 'g', 'Ö': 'o', 'Ş': 's', 'Ü': 'u' };
  return label
    .split('')
    .map(ch => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
};

// Başvurunun kategorisini deney kataloğundan bulur; bulunamazsa kayıttaki kategoriyi kullanır
export const resolveAppCategory = (
  app: { testId: string; category: CategoryKey },
  tests: LabTest[]
): CategoryKey => {
  const t = tests.find(x => x.id === app.testId);
  return t ? t.category : app.category;
};
