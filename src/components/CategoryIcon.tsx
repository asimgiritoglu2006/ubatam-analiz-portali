/**
 * KATEGORİ İKONU — Kategori id'sine göre uygun ikonu seçer.
 */
import React from 'react';
import { Scissors, Atom, Droplets, Layers, Tag } from 'lucide-react';
import { CategoryKey } from '../types';

// Yerleşik kategorilerin ikonları; yeni eklenen kategoriler için genel "etiket" ikonu kullanılır
export const CategoryIcon: React.FC<{ id: CategoryKey; className?: string }> = ({ id, className = 'w-4 h-4' }) => {
  switch (id) {
    case 'tekstil': return <Scissors className={className} />;
    case 'kimyasal': return <Atom className={className} />;
    case 'su_atiksu': return <Droplets className={className} />;
    case 'deri': return <Layers className={className} />;
    default: return <Tag className={className} />;
  }
};
