// Takvim hesapları. Günler hep "2026-12-27" biçiminde tutulur.
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUNLER = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const iki = (n: number) => String(n).padStart(2, '0');
const utc = (g: string) => Date.parse(`${g}T00:00:00Z`);

export const bugun = (t = new Date()) => `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`;
export const gunEkle = (g: string, n: number) => new Date(utc(g) + n * 86400000).toISOString().slice(0, 10);
export const gunSay = (bas: string, son: string) => Math.round((utc(son) - utc(bas)) / 86400000);
/** 0 pazartesi ... 6 pazar */
export const haftaGunu = (g: string) => (new Date(utc(g)).getUTCDay() + 6) % 7;
export const enGec = (a: string, b: string) => (a > b ? a : b);

/** "Bugün", "Yarın" ya da "29 Ara Sal" */
export function gunYaz(g: string, simdi = bugun()) {
  const n = gunSay(simdi, g);
  if (n === 0) return 'Bugün';
  if (n === 1) return 'Yarın';
  return `${Number(g.slice(8))} ${AY[Number(g.slice(5, 7)) - 1].slice(0, 3)} ${GUNLER[haftaGunu(g)]}`;
}

export const ayYaz = (ay: string) => `${AY[Number(ay.slice(5, 7)) - 1]} ${ay.slice(0, 4)}`;
export const ayEkle = (ay: string, n: number) => {
  const t = Number(ay.slice(0, 4)) * 12 + Number(ay.slice(5, 7)) - 1 + n;
  return `${Math.floor(t / 12)}-${iki((t % 12) + 1)}-01`;
};
/** Ayın günleri, pazartesiden başlayan haftalar halinde. Boş kutular null. */
export function ayGunleri(ay: string): (string | null)[] {
  const ilk = `${ay.slice(0, 7)}-01`;
  const boy = gunSay(ilk, ayEkle(ilk, 1));
  return [...Array<null>(haftaGunu(ilk)).fill(null), ...Array.from({ length: boy }, (_, i) => gunEkle(ilk, i))];
}

const SABIT: Record<string, string> = {
  '01-01': 'Yılbaşı', '04-23': '23 Nisan', '05-01': '1 Mayıs', '05-19': '19 Mayıs', '07-15': '15 Temmuz', '08-30': '30 Ağustos', '10-29': 'Cumhuriyet Bayramı',
};
// Dini bayramlar, arife dahil (Diyanet takvimi). Her yıl yeni yılın tarihleri eklenmeli.
const BAYRAM: [string, string, string][] = [
  ['2027-03-08', '2027-03-11', 'Ramazan Bayramı'],
  ['2027-05-15', '2027-05-19', 'Kurban Bayramı'],
];
export const tatil = (g: string): string | null =>
  BAYRAM.find(([a, b]) => g >= a && g <= b)?.[2] ?? SABIT[g.slice(5)] ?? null;
