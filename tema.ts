// Uygulamanın bütün renkleri burada. Bir rengi değiştirmek için sadece bu dosyayı düzenle.
import type { Kategori } from './tipler';

export const renk = {
  turuncu: '#F47A42',
  turuncuAcik: '#FFE0D0',
  yazi: '#10231B',
  soluk: '#4C5F56',
  kagit: '#FFFFFF',
  gri: '#F5F6F5',
  cizgi: '#E1E6E3',
  uyari: '#B3261E',
  yesil: '#1F6B4A',
  // Harita
  deniz: '#CFE3EC',
  kara: '#FBF6F1',
  sinir: '#EADFD6',
};

export const kategoriler: { id: Kategori; ad: string; renk: string; ikon: string }[] = [
  { id: 'yemek', ad: 'Yemek', renk: '#C4430E', ikon: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.2 1-3.5 4-3.5 8H17' },
  { id: 'gezi', ad: 'Gezi', renk: '#1F6B4A', ikon: 'M4 21h16M4 8.5h16L12 3zM7 9v12M12 9v12M17 9v12' },
  { id: 'konak', ad: 'Otel', renk: '#2A55A5', ikon: 'M3 19V6M3 15.5h18V19M21 15.5V13a3 3 0 0 0-3-3h-7v5.5M7 12.8a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2' },
];

export const kategoriBul = (id: Kategori) => kategoriler.find((k) => k.id === id)!;
