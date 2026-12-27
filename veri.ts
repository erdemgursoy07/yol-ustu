import { gunSaati } from './plan';
import { enIyiSec, rotaYap, yerDegeri, type Veri } from './rota';
import type { GoogleBilgi, Il, Kategori, Rota, RotaYeri, Yer } from './tipler';
import googleOrnek from './google-ornek.json';
import haritaVerisi from './harita.json';
import illerVerisi from './iller.json';
import gezi from './gezi.json';
import konak from './konak.json';
import yemek from './yemek.json';
import mesafeler from './mesafeler.json';
import yolNoktalari from './yol-noktalari.json';

export const iller: Il[] = illerVerisi;
export const ilHarita: Record<string, string> = haritaVerisi;

const etiketle = (liste: Omit<Yer, 'kategori'>[], kategori: Kategori): Yer[] => liste.map((y) => ({ ...y, kategori }));
const yerler: Yer[] = [...etiketle(yemek, 'yemek'), ...etiketle(gezi, 'gezi'), ...etiketle(konak, 'konak')];

const bilgiler = googleOrnek.yerler as unknown as Record<string, GoogleBilgi>;

// Canlı Google Places bağlantısı kurulunca sadece bu fonksiyon değişecek.
export const googleBilgisi = (yerId: string): GoogleBilgi | undefined => bilgiler[yerId];

/** Az yorumlu yüksek puanlar tek başına öne geçmesin diye puan, yorum sayısıyla dengelenir. */
export function puanla(y: Yer): number {
  if (y.kategori === 'gezi') return 3.6 + (y.onem ?? 1) * 0.4;
  const g = bilgiler[y.id];
  return g ? (g.puan * g.yorum + 4 * 600) / (g.yorum + 600) : 3.5;
}

const veri: Veri = { iller, mesafeler, yerler, yolNoktalari, puanla };
export const rotaBul = (nereden: string, nereye: string): Rota => rotaYap(veri, nereden, nereye);
export const enIyiler = (rota: Rota, kategori: Kategori) => enIyiSec(rota, kategori, puanla);
export const degeri = (y: RotaYeri) => yerDegeri(y, puanla);

/** Bir yerin saati. gun: 0 bugün, 1 yarın. */
export const saatBul = (yerId: string, gun: number) =>
  // JavaScript haftayı pazardan, bizim veri pazartesiden başlatır.
  gunSaati(googleBilgisi(yerId), new Date().getDay() + 6 + gun);

/** Şehir seçiminde ilk görünen iller. */
export const cokSecilenler = ['istanbul', 'ankara', 'izmir', 'antalya', 'bursa', 'adana', 'konya', 'gaziantep', 'trabzon', 'mugla', 'kayseri', 'samsun'];
