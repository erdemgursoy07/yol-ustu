// İki şehir arasındaki yolu ve yol üstündeki yerleri bulur.
import type { Il, Kategori, Rota, RotaIli, RotaYeri, Yer, YolNoktasi } from './tipler';

export interface Veri { iller: Il[]; mesafeler: number[][]; yerler: Yer[]; yolNoktalari: Record<string, number[][]>; puanla: (y: Yer) => number }

// Otoyol bağlantısı olan iller. İkisi arasında ortalama hız daha yüksek alınır.
const OTOYOL = new Set(['istanbul', 'kocaeli', 'sakarya', 'duzce', 'bolu', 'ankara', 'edirne', 'kirklareli', 'tekirdag', 'yalova', 'bursa', 'balikesir', 'manisa', 'izmir', 'aydin', 'aksaray', 'nigde', 'mersin', 'adana', 'osmaniye', 'gaziantep', 'sanliurfa']);
const MOLA: Record<Kategori, number | null> = { yemek: 45, gezi: 60, konak: null };

export const ilMesafesi = (m: number[][], a: number, b: number) => (a === b ? 0 : a < b ? m[a][b - a - 1] : m[b][a - b - 1]);

const surus = (km: number, a: Il, b: Il) => (km / (OTOYOL.has(a.id) && OTOYOL.has(b.id) ? 105 : 82)) * 60;

/** Dijkstra. Uzun atlamalar biraz cezalı olduğundan yol, üstündeki illere uğrayarak kurulur. */
export function ilYolu(veri: Veri, basla: number, bitis: number): number[] {
  const n = veri.iller.length;
  const en = new Array<number>(n).fill(Infinity);
  const onceki = new Array<number>(n).fill(-1);
  const bitti = new Array<boolean>(n).fill(false);
  en[basla] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!bitti[i] && (u < 0 || en[i] < en[u])) u = i;
    if (u === bitis) break;
    bitti[u] = true;
    for (let v = 0; v < n; v++) {
      if (bitti[v]) continue;
      const yeni = en[u] + ilMesafesi(veri.mesafeler, u, v) ** 1.12;
      if (yeni < en[v]) { en[v] = yeni; onceki[v] = u; }
    }
  }
  const yol = [bitis];
  while (yol[0] !== basla) yol.unshift(onceki[yol[0]]);
  return yol;
}

// Türkiye ölçeğinde yeterli düz koordinat (km).
const nokta = (p: { enlem: number; boylam: number }) => ({ x: p.boylam * 111.3 * Math.cos((39 * Math.PI) / 180), y: p.enlem * 111.3 });

export const uzaklik = (a: { enlem: number; boylam: number }, b: { enlem: number; boylam: number }) => {
  const [p, q] = [nokta(a), nokta(b)];
  return Math.hypot(p.x - q.x, p.y - q.y);
};

function yolaYaklas(cizgi: YolNoktasi[], konum: { enlem: number; boylam: number }) {
  const p = nokta(konum);
  let en = { uzak: Infinity, km: 0, dk: 0 };
  for (let i = 1; i < cizgi.length; i++) {
    const [d1, d2] = [cizgi[i - 1], cizgi[i]];
    const [a, b] = [nokta(d1), nokta(d2)];
    const [vx, vy] = [b.x - a.x, b.y - a.y];
    const t = Math.min(1, Math.max(0, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy || 1)));
    const uzak = Math.hypot(p.x - a.x - t * vx, p.y - a.y - t * vy);
    if (uzak < en.uzak) en = { uzak, km: d1.km + t * (d2.km - d1.km), dk: d1.dk + t * (d2.dk - d1.dk) };
  }
  return en;
}

export function rotaYap(veri: Veri, baslaId: string, bitisId: string): Rota {
  const { iller, mesafeler } = veri;
  const yol = ilYolu(veri, iller.findIndex((i) => i.id === baslaId), iller.findIndex((i) => i.id === bitisId));

  const duraklar: RotaIli[] = [{ il: iller[yol[0]], km: 0, dk: 0 }];
  for (let i = 1; i < yol.length; i++) {
    const once = duraklar[i - 1];
    const km = ilMesafesi(mesafeler, yol[i - 1], yol[i]);
    duraklar.push({ il: iller[yol[i]], km: once.km + km, dk: once.dk + surus(km, once.il, iller[yol[i]]) });
  }

  // Yolun çizgisi: il merkezleri ve bilinen ara noktalar (köprü, kavşak, yol üstü ilçeler).
  const cizgi: YolNoktasi[] = [{ enlem: duraklar[0].il.enlem, boylam: duraklar[0].il.boylam, km: 0, dk: 0 }];
  for (let i = 1; i < duraklar.length; i++) {
    const [d1, d2] = [duraklar[i - 1], duraklar[i]];
    const duz = veri.yolNoktalari[`${d1.il.id}|${d2.il.id}`];
    const ters = veri.yolNoktalari[`${d2.il.id}|${d1.il.id}`];
    const ara = (duz ?? (ters ? [...ters].reverse() : [])).map(([enlem, boylam]) => ({ enlem, boylam }));
    const hepsi = [d1.il, ...ara, d2.il];
    const boylar = hepsi.slice(1).map((p, k) => uzaklik(hepsi[k], p));
    const toplam = boylar.reduce((t, b) => t + b, 0);
    let gidilen = 0;
    boylar.forEach((b, k) => {
      gidilen += b;
      const oran = gidilen / toplam;
      const p = hepsi[k + 1];
      cizgi.push({ enlem: p.enlem, boylam: p.boylam, km: d1.km + oran * (d2.km - d1.km), dk: d1.dk + oran * (d2.dk - d1.dk) });
    });
  }

  // Merkezinden geçilmese de yola çok yakın iller (örnek: Ankara - İzmir yolunda Manisa).
  const ilgili = new Set(yol);
  for (let i = 1; i < yol.length; i++) {
    const [a, b] = [yol[i - 1], yol[i]];
    for (let x = 0; x < iller.length; x++) {
      if (ilMesafesi(mesafeler, a, x) + ilMesafesi(mesafeler, x, b) - ilMesafesi(mesafeler, a, b) <= 30) ilgili.add(x);
    }
  }
  const ilgiliId = new Set([...ilgili].map((i) => iller[i].id));

  const yerler = veri.yerler.filter((y) => ilgiliId.has(y.il)).map((y): RotaYeri => {
    // Yerin yola en yakın noktasını bul.
    const en = yolaYaklas(cizgi, y);
    return {
      ...y,
      ilAd: iller.find((i) => i.id === y.il)!.ad,
      km: Math.round(en.km), dk: en.dk,
      sapmaDk: Math.max(10, Math.round((5 + en.uzak * 2.6) / 5) * 5),
      molaDk: MOLA[y.kategori],
    };
  }).filter((y) => y.sapmaDk <= 150 || y.il === baslaId || y.il === bitisId);
  yerler.sort((a, b) => a.km - b.km);

  const son = duraklar[duraklar.length - 1];
  return { baslangic: duraklar[0].il, bitis: son.il, km: son.km, sureDk: Math.round(son.dk / 5) * 5, iller: duraklar, cizgi, yerler };
}

/**
 * Bir kategoride en iyi yerler, yol sırasında. Yol eşit parçalara bölünür ve her parçadan
 * en yüksek puanlı yer seçilir; böylece öneriler tek şehre yığılmaz. Başlangıç ve bitiş ili
 * ancak arada yeterli yer yoksa kullanılır.
 */
export function enIyiSec(rota: Rota, kategori: Kategori, puanla: (y: Yer) => number, adet = 5, uygun: (y: RotaYeri) => boolean = () => true): RotaYeri[] {
  const hepsi = rota.yerler.filter((y) => y.kategori === kategori && uygun(y));
  const uc = (y: Yer) => y.il === rota.baslangic.id || y.il === rota.bitis.id;
  const yakin = hepsi.filter((y) => !uc(y) && y.sapmaDk <= (kategori === 'gezi' ? 75 : 40));
  const secilen: RotaYeri[] = [];
  const ekle = (liste: RotaYeri[]) => {
    const kalan = liste.filter((y) => !secilen.includes(y));
    // Aynı ilden ikinci yer, ancak başka il kalmadıysa.
    const enAz = Math.min(...kalan.map((y) => secilen.filter((s) => s.il === y.il).length));
    const [en] = kalan
      .filter((y) => secilen.filter((s) => s.il === y.il).length === enAz)
      .sort((a, b) => yerDegeri(b, puanla) - yerDegeri(a, puanla));
    if (en) secilen.push(en);
  };
  for (let i = 0; i < adet; i++) ekle(yakin.filter((y) => y.km >= (rota.km * i) / adet && y.km < (rota.km * (i + 1)) / adet));
  while (secilen.length < adet && yakin.some((y) => !secilen.includes(y))) ekle(yakin);
  while (secilen.length < adet && hepsi.some((y) => !secilen.includes(y))) ekle(hepsi);
  return secilen.sort((a, b) => a.km - b.km);
}

export const yerDegeri = (y: RotaYeri, puanla: (y: Yer) => number) => puanla(y) - y.sapmaDk / 60 - (y.sira - 1) * 0.15;

/** Bir konumun yol üzerindeki karşılığı: kaçıncı dakikadasın, yola kaç km uzaksın? */
export function yoldakiYer(rota: Rota, konum: { enlem: number; boylam: number }) {
  return yolaYaklas(rota.cizgi, konum);
}
