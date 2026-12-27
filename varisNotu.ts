import { acikMi, saatYaz } from './plan';
import type { RotaYeri } from './tipler';
import { saatBul } from './veri';

/** Yere varıldığında açık mı? Kartlarda kısa, mekân sayfasında uzun hali görünür. */
export function varisNotu(y: RotaYeri, varis: number) {
  if (y.molaDk === null) return { kapali: false, kisa: 'fiyatı önceden sor', uzun: 'Oda durumunu ve fiyatı yola çıkmadan sor.' };
  const s = saatBul(y.id, Math.floor(varis / 1440));
  const v = saatYaz(varis);
  switch (acikMi(varis, s)) {
    case 'acik': return { kapali: false, kisa: 'vardığında açık', uzun: `${v} gibi oradasın, o saatte açık` };
    case 'erken': return { kapali: true, kisa: `açılış ${saatYaz(s![0])}`, uzun: `${v} gibi oradasın, açılış ${saatYaz(s![0])}` };
    case 'gec': return { kapali: true, kisa: 'vardığında kapalı', uzun: `${v} gibi oradasın, o saatte kapalı` };
    case 'kapali': return { kapali: true, kisa: 'o gün kapalı', uzun: 'Vardığın gün kapalı' };
    default: return { kapali: false, kisa: y.kategori === 'gezi' ? y.ozet : 'saatini kontrol et', uzun: `${v} gibi oradasın, saatini haritadan kontrol et` };
  }
}
