// Yana kaydırılan yer kartları. Haritadaki iğneler ve numaralarla birlikte hareket eder.
import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { varisNotu } from './varisNotu';
import { molasizVaris, sureYaz, type SaatBul } from './plan';
import { renk } from './tema';
import type { RotaYeri } from './tipler';
import { googleBilgisi } from './veri';
import { Ikon, ikonlar } from './Ikon';
import { puanYaz } from './ortak';
import { Yazi } from './Yazi';

interface Props { yerler: RotaYeri[]; secili: string; sec: (id: string) => void; ac: (y: RotaYeri) => void; genislik: number; kalkis: number; saatBul: SaatBul; /** Seçili kartın çerçeve rengi. */ cerceve: string }

const ARA = 10;
// Tarayıcıda kartların yerine oturması için.
const web = (stil: object) => (Platform.OS === 'web' ? stil : null);

export function YerKartlari({ yerler, secili, sec, ac, genislik, kalkis, saatBul, cerceve }: Props) {
  // Yandaki kartın ucu görünür, böylece kaydırılabildiği anlaşılır.
  const kart = genislik - (yerler.length > 1 ? 68 : 40);
  const adim = kart + ARA;
  const kaydir = useRef<ComponentRef<typeof ScrollView>>(null);
  const bekle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const konum = useRef(0);
  const sira = Math.max(0, yerler.findIndex((y) => y.id === secili));
  const ilk = useRef(true);

  // İğneye ya da numaraya dokununca kart oraya kayar.
  useEffect(() => {
    const hedef = sira * adim;
    if (Math.abs(konum.current - hedef) > 2) kaydir.current?.scrollTo({ x: hedef, animated: !ilk.current });
    ilk.current = false;
  }, [sira, adim, yerler]);
  useEffect(() => () => { if (bekle.current) clearTimeout(bekle.current); }, []);

  // Parmakla kaydırma durunca o kart seçilir.
  const kaydi = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    konum.current = e.nativeEvent.contentOffset.x;
    if (bekle.current) clearTimeout(bekle.current);
    bekle.current = setTimeout(() => {
      const y = yerler[Math.round(konum.current / adim)];
      if (y && y.id !== secili) sec(y.id);
    }, 90);
  };

  return (
    <ScrollView ref={kaydir} horizontal snapToInterval={adim} decelerationRate="fast" showsHorizontalScrollIndicator={false} onScroll={kaydi} scrollEventThrottle={32}
      contentContainerStyle={{ gap: ARA, paddingLeft: 20, paddingRight: genislik - kart - 20 }}
      style={[{ marginHorizontal: -20, marginTop: 8, marginBottom: 12, flexGrow: 0 }, web({ scrollSnapType: 'x mandatory', scrollPaddingLeft: 20 })]}>
      {yerler.map((y) => {
        const g = googleBilgisi(y.id);
        const not = varisNotu(y, molasizVaris(y, kalkis), saatBul);
        const bilgiler = [
          g ? [puanYaz(g.puan), 'Google'] : [`${y.km}.`, 'km'],
          [`${y.sapmaDk} dk`, 'yoldan'],
          y.molaDk === null ? ['1', 'gece'] : [sureYaz(y.molaDk), 'mola'],
        ];
        return (
          <Pressable key={y.id} onPress={() => ac(y)} accessibilityRole="button" accessibilityLabel={`${y.ad}, ayrıntıları aç`} 
            style={[{ width: kart, borderRadius: 20, borderWidth: 2, borderColor: y.id === secili ? cerceve : renk.cizgi, backgroundColor: renk.kagit, paddingHorizontal: 14 }, web({ scrollSnapAlign: 'start', scrollSnapStop: 'always' })]}>
            <View style={{ height: 84, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Yazi boyut={y.ad.length > 20 ? 19 : 23} agirlik="siyah" numberOfLines={2}>{y.ad}</Yazi>
                <Yazi renk={not.kapali ? renk.uyari : renk.soluk} numberOfLines={1} style={{ marginTop: 3 }}>{y.ilAd}, {not.kisa}</Yazi>
              </View>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: renk.gri, alignItems: 'center', justifyContent: 'center' }}>
                <Ikon d={ikonlar.bilgi} renk={renk.yazi} boyut={22} kalinlik={2.8} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: renk.cizgi, paddingTop: 8, paddingBottom: 9 }}>
              {bilgiler.map(([a, b]) => <Yazi key={b} boyut={14}><Yazi boyut={17} agirlik="siyah">{a}</Yazi> {b}</Yazi>)}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
