import { useEffect, useMemo, useState } from 'react';
import { bugun, gunSay } from './gun';
import { TAHMIN_GUN, tahminAl, yolNoktalari, type HavaNoktasi, type SaatlikTahmin } from './hava';
import type { planYap } from './plan';
import type { Rota } from './tipler';

export type HavaDurumu = { hal: 'bekliyor' | 'hata' | 'uzak' } | { hal: 'tamam'; noktalar: HavaNoktasi[] };

/** Yolun geçtiği illerin, oradan geçilecek saatteki havası. */
export function useHava(rota: Rota, tarih: string, kalkis: number, p: ReturnType<typeof planYap>) {
  const [deneme, setDeneme] = useState(0);
  const [cevap, setCevap] = useState<{ anahtar: string; tahmin: SaatlikTahmin[] | null } | null>(null);
  const uzak = gunSay(bugun(), tarih) > TAHMIN_GUN;
  const gunler = p.gunFarki + 1;
  const anahtar = `${rota.iller.map((i) => i.il.id).join()}|${tarih}|${gunler}|${deneme}`;
  useEffect(() => {
    if (uzak) return;
    let gecerli = true;
    tahminAl(rota.iller.map((i) => i.il), tarih, gunler)
      .then((tahmin) => { if (gecerli) setCevap({ anahtar, tahmin }); })
      .catch(() => { if (gecerli) setCevap({ anahtar, tahmin: null }); });
    return () => { gecerli = false; };
  }, [anahtar, uzak]);
  const durum = useMemo((): HavaDurumu => {
    if (uzak) return { hal: 'uzak' };
    if (cevap?.anahtar !== anahtar) return { hal: 'bekliyor' };
    if (!cevap.tahmin) return { hal: 'hata' };
    return { hal: 'tamam', noktalar: yolNoktalari(rota, kalkis, p.duraklar, cevap.tahmin, tarih) };
  }, [uzak, cevap, anahtar, rota, kalkis, p, tarih]);
  return { durum, tekrar: () => setDeneme((n) => n + 1) };
}
