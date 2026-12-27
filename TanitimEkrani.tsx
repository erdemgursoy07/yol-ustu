// İlk açılışta çıkan 3 sayfalık tanıtım. Ana ekrandaki "?" ile tekrar açılır.
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Easing, Image, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dugme } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { renk } from './tema';

// Resimler 390 x 520 ölçüsünde; parlayan yerler aynı ölçüde verilir.
const EN = 390;
const BOY = 520;
const SAYFALAR = [
  { baslik: 'Yolunu seç', yazi: 'Şehirleri ve günü seç, sonra parlayan düğmeye bas.', zemin: renk.turuncu, yaziRengi: renk.yazi, resim: require('./tanitim1.jpg'), tarif: 'Şehir, gün ve saat seçimi', isik: { x: 20, y: 436, w: 350, h: 58, r: 20 }, kayar: false },
  { baslik: 'Kaydır, beğen, ekle', yazi: 'Kartları yana kaydır, beğendiğin yeri plana ekle.', zemin: renk.yesil, yaziRengi: '#FFFFFF', resim: require('./tanitim2.jpg'), tarif: 'Yana kaydırılan mekân kartları', isik: { x: 20, y: 239, w: 322, h: 129, r: 20 }, kayar: true },
  { baslik: 'Plan hazır, yola çık', yazi: 'Google Haritalar açılır, seni duraklarınla götürür.', zemin: renk.turuncu, yaziRengi: renk.yazi, resim: require('./tanitim3.jpg'), tarif: 'Saatleriyle yolculuk planı', isik: { x: 137, y: 436, w: 233, h: 58, r: 20 }, kayar: false },
];

export function TanitimEkrani() {
  const { boyut: { w, h }, tanitimBitir } = useDurum();
  const kenar = useSafeAreaInsets();
  const kaydir = useRef<ComponentRef<typeof ScrollView>>(null);
  const [sira, setSira] = useState(0);
  const s = SAYFALAR[sira];
  const son = sira === SAYFALAR.length - 1;
  const git = (i: number) => { setSira(i); kaydir.current?.scrollTo({ x: i * w, animated: true }); };

  const [an] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let dongu: Animated.CompositeAnimation | null = null;
    let kapandi = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((az) => {
      if (az || kapandi) return;
      dongu = Animated.loop(Animated.timing(an, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
      dongu.start();
    });
    return () => { kapandi = true; dongu?.stop(); };
  }, [an]);
  useEffect(() => {
    const dinle = BackHandler.addEventListener('hardwareBackPress', () => { if (sira) git(sira - 1); else tanitimBitir(); return true; });
    return () => dinle.remove();
  });

  const resimBoy = Math.min(420, h - kenar.top - kenar.bottom - 340);
  const k = Math.min(resimBoy / BOY, (w - 60) / EN);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: s.zemin }}>
      <ScrollView ref={kaydir} horizontal pagingEnabled bounces={false} showsHorizontalScrollIndicator={false} scrollEventThrottle={32}
        onScroll={(e) => { const i = Math.round(e.nativeEvent.contentOffset.x / w); if (i !== sira && Math.abs(e.nativeEvent.contentOffset.x - i * w) < 3) setSira(i); }}>
        {SAYFALAR.map((p, i) => (
          <View key={p.baslik} aria-hidden={i !== sira} style={{ width: w, height: h, backgroundColor: p.zemin, alignItems: 'center', paddingTop: kenar.top + 66 }}>
            <View style={{ width: EN * k, height: BOY * k, borderRadius: 34, boxShadow: '0 22px 54px rgba(16,35,27,0.34)' }}>
              <Image source={p.resim} accessibilityLabel={p.tarif} style={{ width: EN * k, height: BOY * k, borderRadius: 34 }} />
              <View pointerEvents="none" style={{ position: 'absolute', left: p.isik.x * k - 5, top: p.isik.y * k - 5, width: p.isik.w * k + 10, height: p.isik.h * k + 10, borderRadius: p.isik.r * k + 5, borderWidth: 4, borderColor: renk.yazi }} />
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: p.isik.x * k - 5, top: p.isik.y * k - 5, width: p.isik.w * k + 10, height: p.isik.h * k + 10, borderRadius: p.isik.r * k + 5, borderWidth: 4, borderColor: renk.turuncu, opacity: an.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 0, 0] }), transform: [{ scale: an.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1.09, 1.09] }) }] }} />
              {p.kayar && (
                <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 250 * k, top: (p.isik.y + 44) * k, width: 46, height: 46, borderRadius: 23, borderWidth: 4, borderColor: '#FFFFFF', backgroundColor: 'rgba(244,122,66,0.85)', opacity: an.interpolate({ inputRange: [0, 0.12, 0.7, 0.85, 1], outputRange: [0, 1, 1, 0, 0] }), transform: [{ translateX: an.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 0, -170 * k, -170 * k] }) }] }} />
              )}
            </View>
            <Yazi boyut={h < 720 ? 28 : 33} agirlik="siyah" renk={p.yaziRengi} accessibilityRole="header" style={{ marginTop: h < 720 ? 20 : 30, textAlign: 'center', paddingHorizontal: 20 }}>{p.baslik}</Yazi>
            <Yazi boyut={18} renk={p.yaziRengi} style={{ marginTop: 8, textAlign: 'center', paddingHorizontal: 28 }}>{p.yazi}</Yazi>
          </View>
        ))}
      </ScrollView>
      {!son && (
        <Pressable onPress={tanitimBitir} accessibilityRole="button" accessibilityLabel="Tanıtımı geç" style={({ pressed }) => ({ position: 'absolute', right: 10, top: kenar.top + 10, height: 48, paddingHorizontal: 16, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
          <Yazi boyut={17} agirlik="cokKalin" renk={s.yaziRengi}>Geç</Yazi>
        </Pressable>
      )}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(20, kenar.bottom + 8), gap: 16 }}>
        <View accessible accessibilityLabel={`${sira + 1}. sayfa, toplam ${SAYFALAR.length}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          {SAYFALAR.map((p, i) => <View key={p.baslik} style={{ width: i === sira ? 28 : 9, height: 9, borderRadius: 5, backgroundColor: s.yaziRengi, opacity: i === sira ? 1 : 0.35 }} />)}
        </View>
        <Dugme yazi={son ? 'Başla' : 'Devam'} tur="koyu" bas={() => (son ? tanitimBitir() : git(sira + 1))} />
      </View>
    </View>
  );
}
