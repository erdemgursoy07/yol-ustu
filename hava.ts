// Yol boyunca hava tahmini. Kaynak: Open-Meteo (anahtar gerekmez, ticari kullanım için ücretli plan ister).
import type { Il, Rota } from './tipler';
import type { PlanDuragi } from './plan.ts';
import { bugun, gunEkle, gunSay } from './gun.ts';

/** Tahmin bugün dahil 16 günü kapsar. */
export const TAHMIN_GUN = 15;

export type HavaTuru = 'acik' | 'bulut' | 'sis' | 'yagmur' | 'kar' | 'firtina';
export interface Hava { tur: HavaTuru; ad: string; derece: number; /** 0 iyi, 1 dikkat etmeye değmez, 2 dikkat, 3 tehlikeli */ risk: number }
export interface HavaNoktasi { il: Il; dakika: number; hava: Hava | null }
export interface SaatlikTahmin { time: string[]; temperature_2m: (number | null)[]; weather_code: (number | null)[]; wind_gusts_10m: (number | null)[] }

/** WMO hava kodunu sade Türkçeye çevirir. */
export function havaYorumla(kod: number, derece: number, ruzgar: number): Hava {
  const h = (tur: HavaTuru, ad: string, risk: number): Hava => ({ tur, ad, derece: Math.round(derece), risk });
  if (kod >= 95) return h('firtina', 'gök gürültülü fırtına', 3);
  if (kod === 75 || kod === 86) return h('kar', 'yoğun kar', 3);
  if (kod === 77 || (kod >= 71 && kod <= 75) || kod === 85) return h('kar', 'kar', 3);
  if ([56, 57, 66, 67].includes(kod)) return h('yagmur', 'buzlanma yapan yağmur', 3);
  if (kod === 65 || kod === 82) return h('yagmur', 'kuvvetli yağmur', 2);
  if (kod >= 51) return h('yagmur', derece <= 1 ? 'yağmur, buzlanma olabilir' : kod < 60 ? 'çiseleme' : 'yağmur', derece <= 1 ? 3 : 1);
  if (kod === 45 || kod === 48) return h('sis', 'sis', 2);
  if (ruzgar >= 75) return h('bulut', 'kuvvetli rüzgâr', 2);
  if (kod === 3) return h('bulut', 'bulutlu', 0);
  return h('acik', kod === 2 ? 'parçalı bulutlu' : 'açık', 0);
}

/** Molalar da hesaba katılarak, yolun bir noktasından geçilen dakika. */
export function gecisDakikasi(dk: number, kalkis: number, duraklar: PlanDuragi[]) {
  const once = duraklar.filter((d) => d.yer.dk < dk).pop();
  return once ? once.ayrilis + (dk - once.yer.dk) : kalkis + dk;
}

/** Geçiş saatini içine alan iki saatlik değerin kötü olanı. */
export function saattekiHava(t: SaatlikTahmin, tarih: string, dakika: number): Hava | null {
  const gun = gunEkle(tarih, Math.floor(dakika / 1440));
  const saat = Math.floor((dakika % 1440) / 60);
  const i = t.time.indexOf(`${gun}T${String(saat).padStart(2, '0')}:00`);
  if (i < 0) return null;
  const adaylar = [i, i + 1].flatMap((k) => {
    const [kod, derece] = [t.weather_code[k], t.temperature_2m[k]];
    return kod == null || derece == null ? [] : [havaYorumla(kod, derece, t.wind_gusts_10m[k] ?? 0)];
  });
  return adaylar.sort((a, b) => b.risk - a.risk)[0] ?? null;
}

const bellek = new Map<string, { an: number; soz: Promise<SaatlikTahmin[]> }>();

export function tahminAl(iller: Il[], tarih: string, gunler: number): Promise<SaatlikTahmin[]> {
  const son = gunEkle(tarih, Math.min(gunler, TAHMIN_GUN - gunSay(bugun(), tarih)));
  const url = 'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${iller.map((i) => i.enlem).join(',')}&longitude=${iller.map((i) => i.boylam).join(',')}` +
    `&hourly=temperature_2m,weather_code,wind_gusts_10m&timezone=${iller.map(() => 'Europe%2FIstanbul').join(',')}&start_date=${tarih}&end_date=${son}`;
  const eski = bellek.get(url);
  if (eski && Date.now() - eski.an < 30 * 60000) return eski.soz;
  const soz = (async () => {
    const iptal = new AbortController();
    const sure = setTimeout(() => iptal.abort(), 12000);
    try {
      const c = await fetch(url, { signal: iptal.signal });
      if (!c.ok) throw new Error(`hava ${c.status}`);
      const v = await c.json();
      const liste: { hourly: SaatlikTahmin }[] = Array.isArray(v) ? v : [v];
      if (liste.length !== iller.length || !liste.every((x) => Array.isArray(x.hourly?.time))) throw new Error('hava verisi eksik');
      return liste.map((x) => x.hourly);
    } finally { clearTimeout(sure); }
  })();
  bellek.set(url, { an: Date.now(), soz });
  soz.catch(() => bellek.delete(url));
  return soz;
}

/** Ekrana sığacak kadar nokta: başlangıç, bitiş, en riskli yerler ve yola eşit dağılmış iller. */
export function gosterilecek(noktalar: HavaNoktasi[], adet = 6): HavaNoktasi[] {
  if (noktalar.length <= adet) return noktalar;
  const son = noktalar.length - 1;
  const sec = new Set([0, son]);
  noktalar.map((n, i) => ({ i, r: n.hava?.risk ?? 0 })).filter((x) => x.r >= 2).sort((a, b) => b.r - a.r).forEach((x) => { if (sec.size < adet) sec.add(x.i); });
  for (let k = 1; sec.size < adet && k < adet; k++) sec.add(Math.round((k * son) / (adet - 1)));
  for (let i = 1; sec.size < adet; i++) sec.add(i);
  return [...sec].sort((a, b) => a - b).map((i) => noktalar[i]);
}

export const yolNoktalari = (rota: Rota, kalkis: number, duraklar: PlanDuragi[], tahmin: SaatlikTahmin[], tarih: string): HavaNoktasi[] =>
  rota.iller.map(({ il, dk }, i) => {
    const dakika = gecisDakikasi(dk, kalkis, duraklar);
    return { il, dakika, hava: saattekiHava(tahmin[i], tarih, dakika) };
  });
