export type Kategori = 'yemek' | 'gezi' | 'konak';
export type Ekran = 'ara' | 'sehir' | 'rota' | 'detay' | 'plan' | 'acim' | 'gun' | 'hava' | 'al';

export interface Il {
  id: string;
  ad: string;
  enlem: number;
  boylam: number;
  /** İlin meşhur lezzeti. */
  lezzet: string;
}

export interface Yer {
  id: string;
  il: string;
  kategori: Kategori;
  /** İl içindeki sırası: 1 en iyi. */
  sira: number;
  ad: string;
  /** Yemek ve otelde semt/ilçe, gezide kısa açıklama. */
  ozet: string;
  enlem: number;
  boylam: number;
  googlePlaceId?: string;
  /** Gezi yerleri için önem: 3 mutlaka gör, 1 vaktin varsa. */
  onem?: number;
  /** İsteğe bağlı: "Neden burada?" bölümünde otomatik yazı yerine görünür. */
  neden?: string;
}

/** Bir yerin, seçilen rotaya göre hesaplanmış hali. */
export interface RotaYeri extends Yer {
  ilAd: string;
  /** Yola çıkıştan itibaren yaklaşık km ve sürüş dakikası. */
  km: number;
  dk: number;
  /** Yoldan ayrılıp dönmenin eklediği toplam dakika. */
  sapmaDk: number;
  /** null = gece konaklaması. */
  molaDk: number | null;
}

export interface RotaIli { il: Il; km: number; dk: number }

export interface YolNoktasi { enlem: number; boylam: number; km: number; dk: number }

export interface Rota {
  baslangic: Il;
  bitis: Il;
  km: number;
  sureDk: number;
  /** Başlangıç ve bitiş dahil, yolun geçtiği iller. */
  iller: RotaIli[];
  /** Yolun haritadaki çizgisi. */
  cizgi: YolNoktasi[];
  /** Yola yakın bütün yerler, km sırasında. */
  yerler: RotaYeri[];
}

/** Açılış ve kapanış, gece yarısından itibaren dakika. null = o gün kapalı. */
export type GunSaati = [number, number] | null;

export interface GoogleBilgi {
  puan: number;
  yorum: number;
  /** Her gün aynıysa tek saat, değilse pazartesiden başlayan 7 gün. */
  saat?: [number, number] | GunSaati[];
}
