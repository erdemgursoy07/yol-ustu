// Açılış animasyonu. İlk açılışta 3,5 saniye, sonrakilerde 1 saniye. Dokununca geçilir.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Ikon } from './Ikon';
import { Yazi } from './Yazi';
import { kategoriler } from './tema';

const ANAHTAR = 'yol-ustu/acilis-goruldu';
export const TURUNCU = '#F47A42';
const DESEN = '#F06E36';
const KOYU = '#10231B';
const native = Platform.OS !== 'web';

const CizilenYol = Animated.createAnimatedComponent(Path);

// Ü harfi 100 birimlik karede çizildi: sol kol, yarım daire, sağ kol.
const U = 'M28 33V54A22 22 0 0 0 72 54V33';
const UZUNLUK = 21 + Math.PI * 22 + 21;
const BOY = 300;
const B = BOY / 100;
// Arabanın Ü üzerindeki konumları.
const ADIM = 24;
const izler = Array.from({ length: ADIM + 1 }, (_, i) => {
  const s = (i / ADIM) * UZUNLUK;
  if (s <= 21) return { x: 28, y: 33 + s, aci: 90 };
  if (s >= 21 + Math.PI * 22) return { x: 72, y: 54 - (s - 21 - Math.PI * 22), aci: -90 };
  const t = (s - 21) / 22;
  return { x: 50 - 22 * Math.cos(t), y: 54 + 22 * Math.sin(t), aci: 90 - (t * 180) / Math.PI };
});
const giris = izler.map((_, i) => i / ADIM);

function KayanDesen() {
  const kay = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(kay, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: native }));
    a.start();
    return () => a.stop();
  }, [kay]);
  const ARA = 104;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: -80, right: -80, top: -80, bottom: -80, transform: [{ rotate: '-9deg' }], gap: 62 }}>
      {Array.from({ length: 11 }, (_, satir) => (
        <Animated.View key={satir} style={{
          flexDirection: 'row', width: ARA * 12, marginLeft: -ARA * 3,
          transform: [{ translateX: kay.interpolate({ inputRange: [0, 1], outputRange: satir % 2 ? [0, -ARA * 3] : [-ARA * 3, 0] }) }],
        }}>
          {Array.from({ length: 12 }, (_, i) => (
            <View key={i} style={{ width: ARA, alignItems: 'center' }}>
              <Ikon d={kategoriler[(i + satir) % 3].ikon} renk={DESEN} boyut={46} kalinlik={1.9} />
            </View>
          ))}
        </Animated.View>
      ))}
    </View>
  );
}

export function AcilisEkrani({ bitti, hazir }: { bitti: () => void; hazir: () => void }) {
  // ms cinsinden zaman çizelgesi. Kısa açılışta doğrudan son kareden başlar.
  const zaman = useRef(new Animated.Value(0)).current;
  const [mod, setMod] = useState<'uzun' | 'kisa' | null>(null);
  const [hareketAz, setHareketAz] = useState(false);
  const bitir = useRef(bitti);
  bitir.current = bitti;

  useEffect(() => {
    let iptal = false;
    Promise.all([
      AsyncStorage.getItem(ANAHTAR).catch(() => null),
      AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
    ]).then(([goruldu, az]) => {
      if (iptal) return;
      const kisa = Boolean(goruldu) || az;
      if (kisa) zaman.setValue(3000);
      setHareketAz(az);
      setMod(kisa ? 'kisa' : 'uzun');
      AsyncStorage.setItem(ANAHTAR, '1').catch(() => {});
    });
    return () => { iptal = true; };
  }, [zaman]);

  useEffect(() => {
    if (!mod) return;
    hazir();
    const sayac = setTimeout(() => bitir.current(), mod === 'uzun' ? 3500 : 1000);
    if (mod === 'uzun') Animated.timing(zaman, { toValue: 3000, duration: 3000, easing: Easing.linear, useNativeDriver: false }).start();
    return () => { clearTimeout(sayac); zaman.stopAnimation(); };
  }, [mod, zaman]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mod) return <View style={[StyleSheet.absoluteFill, { backgroundColor: TURUNCU }]} />;

  const ara = (bas: number, son: number, a: number, b: number, easing = Easing.inOut(Easing.quad)) =>
    zaman.interpolate({ inputRange: [bas, son], outputRange: [a, b], extrapolate: 'clamp', easing });
  const yol = ara(0, 1500, 0, 1);
  const araba = ara(150, 1650, 0, 1);
  const belir = (bas: number, kay = 18) => ({
    opacity: ara(bas, bas + 350, 0, 1),
    transform: [{ translateY: ara(bas, bas + 350, kay, 0, Easing.out(Easing.quad)) }],
  });
  const nokta = (bas: number, x: number) => (
    <Animated.View style={{
      position: 'absolute', left: (x - 8) * B, top: 9 * B, width: 16 * B, height: 16 * B, borderRadius: 8 * B, backgroundColor: '#FFFFFF',
      opacity: ara(bas, bas + 60, 0, 1),
      transform: [{ translateY: ara(bas, bas + 450, -90, 0, Easing.out(Easing.back(1.6))) }],
    }} />
  );

  return (
    <Pressable onPress={() => bitir.current()} accessibilityRole="button" accessibilityLabel="Yol Üstü açılıyor. Geçmek için dokun."
      style={[StyleSheet.absoluteFill, { backgroundColor: TURUNCU, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}>
      {!hareketAz && <KayanDesen />}
      <View style={{ width: BOY, height: 88 * B }}>
        <Svg width={BOY} height={BOY} viewBox="0 0 100 100" style={{ position: 'absolute', overflow: 'visible' }}>
          <CizilenYol d={U} stroke={KOYU} strokeWidth={20} fill="none" strokeDasharray={[UZUNLUK + 1, UZUNLUK + 1]}
            strokeDashoffset={yol.interpolate({ inputRange: [0, 1], outputRange: [UZUNLUK + 1, 0] })} />
        </Svg>
        <Animated.View style={{ position: 'absolute', opacity: ara(1250, 1600, 0, 1) }}>
          <Svg width={BOY} height={BOY} viewBox="0 0 100 100">
            <Path d={U} stroke="#FFFFFF" strokeWidth={2.6} fill="none" strokeDasharray={[7, 5]} />
          </Svg>
        </Animated.View>
        <Animated.View style={{
          position: 'absolute', left: -25, top: -15, width: 50, height: 30,
          opacity: zaman.interpolate({ inputRange: [0, 150, 200, 1650, 1850], outputRange: [0, 0, 1, 1, 0], extrapolate: 'clamp' }),
          transform: [
            { translateX: araba.interpolate({ inputRange: giris, outputRange: izler.map((p) => p.x * B) }) },
            { translateY: araba.interpolate({ inputRange: giris, outputRange: izler.map((p) => p.y * B) }) },
            { rotate: araba.interpolate({ inputRange: giris, outputRange: izler.map((p) => `${p.aci}deg`) }) },
          ],
        }}>
          <Svg width={50} height={30} viewBox="0 0 50 30">
            <Rect x={1} y={2} width={48} height={26} rx={9} fill="#FFFFFF" />
            <Rect x={29} y={6} width={9} height={18} rx={3} fill={KOYU} />
            <Rect x={8} y={7} width={7} height={16} rx={3} fill={KOYU} />
          </Svg>
        </Animated.View>
        {nokta(1650, 36)}
        {nokta(1850, 64)}
      </View>
      <Animated.View style={[{ marginTop: 26 }, belir(1900, 24)]}>
        <Yazi boyut={62} agirlik="siyah" renk={KOYU} maxFontSizeMultiplier={1}>Yol Üstü</Yazi>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 14, marginTop: 20 }}>
        {['Ye', 'Gez', 'Dinlen'].map((soz, i) => (
          <Animated.View key={soz} style={[{ width: 84, alignItems: 'center', gap: 6 }, belir(2150 + i * 180)]}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
              <Ikon d={kategoriler[i].ikon} renk={KOYU} boyut={30} kalinlik={2} />
            </View>
            <Yazi boyut={19} agirlik="kalin" renk={KOYU} maxFontSizeMultiplier={1}>{soz}</Yazi>
          </Animated.View>
        ))}
      </View>
    </Pressable>
  );
}
