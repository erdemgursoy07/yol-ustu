// Saat ve plan hesapları.
import type { GoogleBilgi, GunSaati, Rota, RotaYeri } from './tipler';

const GUN = 1440;

export const saatYaz = (dk: number) => {
  const t = ((Math.round(dk) % GUN) + GUN) % GUN;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

export const sureYaz = (dk: number) => {
  const t = Math.round(dk);
  const saat = Math.floor(t / 60);
  const kalan = t % 60;
  return [saat ? `${saat} sa` : '', kalan ? `${kalan} dk` : ''].filter(Boolean).join(' ') || '0 dk';
};

/** Belirli bir günün saati. gun: 0 pazartesi ... 6 pazar. undefined = bilinmiyor. */
export function gunSaati(g: GoogleBilgi | undefined, gun: number): GunSaati | undefined {
  const s = g?.saat;
  if (!s) return undefined;
  return typeof s[0] === 'number' ? (s as [number, number]) : (s as GunSaati[])[((gun % 7) + 7) % 7];
}

export function saatYazisi(s: GunSaati | undefined) {
  if (s === undefined) return "Google'a bak";
  if (s === null) return 'Bugün kapalı';
  if (s[0] === 0 && s[1] >= GUN) return '24 saat';
  return `${saatYaz(s[0])}–${saatYaz(s[1])}`.replaceAll(':', '.');
}

export function acikMi(varis: number, s: GunSaati | undefined): 'acik' | 'erken' | 'gec' | 'kapali' | 'bilinmiyor' {
  if (s === undefined) return 'bilinmiyor';
  if (s === null) return 'kapali';
  const t = ((varis % GUN) + GUN) % GUN;
  if (s[0] === 0 && s[1] >= GUN) return 'acik';
  if (t + GUN < s[1] - 30) return 'acik'; // gece yarısından sonra kapananlar
  if (t < s[0]) return 'erken';
  if (t > s[1] - 30) return 'gec';
  return 'acik';
}

/** Hiç mola vermeden gidilirse bu yere varış dakikası. */
export const molasizVaris = (yer: RotaYeri, kalkis: number) => kalkis + yer.dk + yer.sapmaDk / 2;

export interface PlanDuragi { yer: RotaYeri; varis: number; ayrilis: number }

export function planYap(rota: Rota, secilenler: string[], kalkis: number) {
  let saat = kalkis;
  let dk = 0;
  const duraklar: PlanDuragi[] = rota.yerler.filter((y) => secilenler.includes(y.id)).map((yer) => {
    saat += yer.dk - dk + yer.sapmaDk / 2;
    dk = yer.dk;
    const varis = saat;
    // Konaklamada ertesi sabah 09.00'da yola devam edilir.
    saat = yer.molaDk === null ? (Math.floor((saat - 5 * 60) / GUN) + 1) * GUN + 9 * 60 : saat + yer.molaDk;
    const durak = { yer, varis, ayrilis: saat };
    saat += yer.sapmaDk / 2;
    return durak;
  });
  saat += rota.sureDk - dk;
  return { duraklar, varis: saat, toplamDk: saat - kalkis, gunFarki: Math.floor(saat / GUN) };
}
