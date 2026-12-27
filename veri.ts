import { haftaGunu } from './gun';
import { gunSaati, type SaatBul } from './plan';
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
import yoreselVerisi from './yoresel.json';

export const iller: Il[] = illerVerisi;
/** "Buradan ne alınır?" ekranı: illerin meşhur ürünleri. */
export const yoresel: Record<string, string[]> = yoreselVerisi;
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
export const enIyiler = (rota: Rota, kategori: Kategori, uygun?: (y: RotaYeri) => boolean) => enIyiSec(rota, kategori, puanla, 5, uygun);
export const degeri = (y: RotaYeri) => yerDegeri(y, puanla);

/** Yola çıkılan güne göre çalışma saatleri. gun: 0 o gün, 1 ertesi gün. */
export const saatBulucu = (tarih: string): SaatBul => (yerId, gun) => gunSaati(googleBilgisi(yerId), haftaGunu(tarih) + gun);

/** Şehir seçiminde ilk görünen iller. */
export const cokSecilenler = ['istanbul', 'ankara', 'izmir', 'antalya', 'bursa', 'adana', 'konya', 'gaziantep', 'trabzon', 'mugla', 'kayseri', 'samsun'];
