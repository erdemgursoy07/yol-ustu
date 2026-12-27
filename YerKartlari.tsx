// Yana kaydırılan yer kartları. Haritadaki iğneler ve numaralarla birlikte hareket eder.
import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { varisNotu } from './varisNotu';
import { molasizVaris, sureYaz, type SaatBul } from './plan';
import { renk } from './tema';
import type { RotaYeri } from './tipler';
import { googleBilgisi } from './veri';
import { Ikon, ikonlar } from './Ikon';
import { puanYaz } from './ortak';
import { Yazi } from './Yazi';

interface Props { yerler: RotaYeri[]; secili: string; sec: (id: string) => void; ac: (y: RotaYeri) => void; genislik: number; kalkis: number; saatBul: SaatBul }

export function YerKartlari({ yerler, secili, sec, ac, genislik, kalkis, saatBul }: Props) {
  const kaydir = useRef<ComponentRef<typeof ScrollView>>(null);
  const bekle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const konum = useRef(0);
  const sira = Math.max(0, yerler.findIndex((y) => y.id === secili));
  const ilk = useRef(true);

  // İğneye ya da numaraya dokununca kart oraya kayar.
  useEffect(() => {
    const hedef = sira * genislik;
    if (Math.abs(konum.current - hedef) > 2) kaydir.current?.scrollTo({ x: hedef, animated: !ilk.current });
    ilk.current = false;
  }, [sira, genislik, yerler]);
  useEffect(() => () => { if (bekle.current) clearTimeout(bekle.current); }, []);

  // Parmakla kaydırma durunca o kart seçilir.
  const kaydi = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    konum.current = e.nativeEvent.contentOffset.x;
    if (bekle.current) clearTimeout(bekle.current);
    bekle.current = setTimeout(() => {
      const y = yerler[Math.round(konum.current / genislik)];
      if (y && y.id !== secili) sec(y.id);
    }, 90);
  };

  return (
    <ScrollView ref={kaydir} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={kaydi} scrollEventThrottle={32}
      style={{ marginHorizontal: -20, flexGrow: 0 }}>
      {yerler.map((y) => {
        const g = googleBilgisi(y.id);
        const not = varisNotu(y, molasizVaris(y, kalkis), saatBul);
        const bilgiler = [
          g ? [puanYaz(g.puan), 'Google'] : [`${y.km}.`, 'km'],
          [`${y.sapmaDk} dk`, 'yoldan'],
          y.molaDk === null ? ['1', 'gece'] : [sureYaz(y.molaDk), 'mola'],
        ];
        return (
          <Pressable key={y.id} onPress={() => ac(y)} accessibilityRole="button" accessibilityLabel={`${y.ad}, ayrıntıları aç`} style={{ width: genislik, paddingHorizontal: 20 }}>
            <View style={{ height: 88, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Yazi boyut={y.ad.length > 24 ? 20 : 24} agirlik="siyah" numberOfLines={2}>{y.ad}</Yazi>
                <Yazi renk={not.kapali ? renk.uyari : renk.soluk} numberOfLines={1} style={{ marginTop: 3 }}>{y.ilAd}, {not.kisa}</Yazi>
              </View>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: renk.gri, alignItems: 'center', justifyContent: 'center' }}>
                <Ikon d={ikonlar.sag} renk={renk.yazi} boyut={22} kalinlik={2.8} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 14 }}>
              {bilgiler.map(([a, b]) => <Yazi key={b} boyut={16}><Yazi boyut={18} agirlik="siyah">{a}</Yazi> {b}</Yazi>)}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
