// Saat ve plan hesapları.
import type { GoogleBilgi, GunSaati, Rota, RotaYeri } from './tipler';
import { uzaklik } from './rota.ts';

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
  if (s === null) return 'Kapalı';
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

/** İki durak arasındaki yol. Birbirine yakın duraklarda ana yola dönülmez. */
function ara(rota: Rota, a: RotaYeri | null, b: RotaYeri | null) {
  if (a && b) {
    const km = uzaklik(a, b);
    if (km < 25) return Math.max(5, (km * 1.35 * 60) / 45);
  }
  const [d1, d2] = [a ? a.dk : 0, b ? b.dk : rota.sureDk];
  return Math.abs(d2 - d1) + (a ? a.sapmaDk / 2 : 0) + (b ? b.sapmaDk / 2 : 0);
}

const yolSuresi = (rota: Rota, sira: RotaYeri[]) =>
  [...sira, null].reduce<{ t: number; onceki: RotaYeri | null }>((s, y) => ({ t: s.t + ara(rota, s.onceki, y), onceki: y }), { t: 0, onceki: null }).t;

/** Seçilen yerleri toplam yolu en kısa yapan sıraya dizer. 7'den fazla durakta yol sırası kullanılır. */
export function enKisaSira(rota: Rota, yerler: RotaYeri[]): RotaYeri[] {
  const temel = [...yerler].sort((a, b) => a.dk - b.dk);
  if (temel.length < 2 || temel.length > 7) return temel;
  let en = temel;
  let enSure = yolSuresi(rota, temel);
  const dene = (secili: RotaYeri[], kalan: RotaYeri[]) => {
    if (!kalan.length) {
      const t = yolSuresi(rota, secili);
      if (t < enSure - 0.5) { en = secili; enSure = t; }
      return;
    }
    kalan.forEach((y, i) => dene([...secili, y], [...kalan.slice(0, i), ...kalan.slice(i + 1)]));
  };
  dene([], temel);
  return en;
}

export interface PlanDuragi { yer: RotaYeri; varis: number; ayrilis: number }

export function planYap(rota: Rota, sira: RotaYeri[], kalkis: number) {
  let saat = kalkis;
  let onceki: RotaYeri | null = null;
  const duraklar: PlanDuragi[] = [];
  for (const yer of sira) {
    saat += ara(rota, onceki, yer);
    const varis = saat;
    // Konaklamada ertesi sabah 09.00'da yola devam edilir.
    saat = yer.molaDk === null ? (Math.floor((saat - 5 * 60) / GUN) + 1) * GUN + 9 * 60 : saat + yer.molaDk;
    duraklar.push({ yer, varis, ayrilis: saat });
    onceki = yer;
  }
  saat += ara(rota, onceki, null);
  return { duraklar, varis: saat, toplamDk: saat - kalkis, ekYolDk: yolSuresi(rota, sira) - rota.sureDk, gunFarki: Math.floor(saat / GUN) };
}

export type SaatBul = (yerId: string, gun: number) => GunSaati | undefined;

export const kapaliDuraklar = (duraklar: PlanDuragi[], saatBul: SaatBul) =>
  duraklar.filter((d) => ['erken', 'gec', 'kapali'].includes(acikMi(d.varis, saatBul(d.yer.id, Math.floor(d.varis / GUN)))));

/**
 * Vardığında kapalı olan yerleri yoldan çıkarır. Biri çıkınca sonrakilerin saati değiştiği için
 * hesap her seferinde yenilenir.
 */
export function kapalilariAyir(rota: Rota, sira: RotaYeri[], kalkis: number, saatBul: SaatBul) {
  let acik = sira;
  const kapali: RotaYeri[] = [];
  for (;;) {
    const [ilk] = kapaliDuraklar(planYap(rota, acik, kalkis).duraklar, saatBul);
    if (!ilk) return { acik, kapali };
    kapali.push(ilk.yer);
    acik = acik.filter((y) => y !== ilk.yer);
  }
}

/** Kapalı yerin yerine: aynı türden, yakınında, vardığında açık ve öbür molaları bozmayan en iyi yer. */
export function yerineOner(rota: Rota, kapali: RotaYeri, acik: RotaYeri[], haric: string[], kalkis: number, saatBul: SaatBul, deger: (y: RotaYeri) => number): PlanDuragi | null {
  const adaylar = rota.yerler
    .filter((y) => y.kategori === kapali.kategori && !haric.includes(y.id) && y.sapmaDk <= (y.kategori === 'gezi' ? 75 : 40))
    .map((y) => ({ y, puan: deger(y) - Math.abs(y.dk - kapali.dk) / 90 }))
    .sort((a, b) => b.puan - a.puan);
  for (const { y } of adaylar) {
    const p = planYap(rota, [...acik, y].sort((a, b) => a.dk - b.dk), kalkis);
    if (!kapaliDuraklar(p.duraklar, saatBul).length) return p.duraklar.find((d) => d.yer === y) ?? null;
  }
  return null;
}

/** En iyi yol: en kısa sıra ve durakların hepsinin açık olduğu, istenen saate en yakın kalkış. */
export function enIyiYol(rota: Rota, yerler: RotaYeri[], kalkis: number, saatBul: SaatBul) {
  const sira = enKisaSira(rota, yerler);
  let en = { kalkis, kapali: kapaliDuraklar(planYap(rota, sira, kalkis).duraklar, saatBul).length };
  for (let fark = 15; fark <= 360 && en.kapali > 0; fark += 15) {
    for (const k of [kalkis + fark, kalkis - fark]) {
      if (k < 5 * 60 || k > 21 * 60) continue;
      const kapali = kapaliDuraklar(planYap(rota, sira, k).duraklar, saatBul).length;
      if (kapali < en.kapali) en = { kalkis: k, kapali };
    }
  }
  return { sira, ...en };
}
