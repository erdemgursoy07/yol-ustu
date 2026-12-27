import type { RotaYeri } from './tipler';

const arama = (y: RotaYeri) => encodeURIComponent(`${y.ad} ${y.ilAd}`);

export const googleYer = (y: RotaYeri) =>
  `https://www.google.com/maps/search/?api=1&query=${arama(y)}${y.googlePlaceId ? `&query_place_id=${y.googlePlaceId}` : ''}`;

// Gezi yerlerinin koordinatı yaklaşık, bu yüzden konum yerine adla aranır.
export const appleYer = (y: RotaYeri) =>
  `https://maps.apple.com/?q=${arama(y)}${y.googlePlaceId ? `&ll=${y.enlem},${y.boylam}` : ''}`;

export const googleRota = (nereden: string, nereye: string, duraklar: RotaYeri[]) => {
  // Google Haritalar en fazla 9 ara durak kabul ediyor.
  const ara = duraklar.slice(0, 9).map((y) => (y.googlePlaceId ? `${y.enlem},${y.boylam}` : `${y.ad} ${y.ilAd}`)).join('|');
  return (
    'https://www.google.com/maps/dir/?api=1&travelmode=driving' +
    `&origin=${encodeURIComponent(`${nereden}, Türkiye`)}&destination=${encodeURIComponent(`${nereye}, Türkiye`)}` +
    (ara ? `&waypoints=${encodeURIComponent(ara)}` : '')
  );
};
