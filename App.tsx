import { Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold, Overpass_900Black, useFonts } from '@expo-google-fonts/overpass';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ikon, ikonlar } from './Ikon';
import { Yazi } from './Yazi';
import { DurumSaglayici, useDurum } from './durum';
import { AdayEkrani } from './AdayEkrani';
import { AcilisEkrani } from './AcilisEkrani';
import { AraEkrani } from './AraEkrani';
import { DetayEkrani } from './DetayEkrani';
import { PlanEkrani } from './PlanEkrani';
import { RotaEkrani } from './RotaEkrani';
import { SehirEkrani } from './SehirEkrani';
import { kategoriBul, renk } from './tema';
import type { Ekran } from './tipler';

// Yazı tipleri yüklenene kadar telefonun kendi açılış resmi kalsın.
SplashScreen.preventAutoHideAsync().catch(() => {});

const ekranlar: Record<Ekran, () => React.JSX.Element> = {
  ara: AraEkrani, sehir: SehirEkrani, rota: RotaEkrani, serit: RotaEkrani, aday: AdayEkrani, detay: DetayEkrani, plan: PlanEkrani,
};

function Govde() {
  const d = useDurum();
  const kenar = useSafeAreaInsets();
  const Acik = ekranlar[d.ekran];
  const ustRenk = d.ekran === 'ara' ? renk.zemin : d.ekran === 'detay' ? kategoriBul(d.yer.kategori).renk : renk.yesil;
  const menu: { ad: string; ikon: string; hedef: Ekran; acik: boolean }[] = [
    { ad: 'Yolculuk', ikon: ikonlar.ara, hedef: 'ara', acik: d.ekran === 'ara' || d.ekran === 'sehir' },
    { ad: 'Rota', ikon: ikonlar.yol, hedef: 'rota', acik: ['rota', 'serit', 'aday', 'detay'].includes(d.ekran) },
    { ad: `Planım (${d.plan.length})`, ikon: ikonlar.plan, hedef: 'plan', acik: d.ekran === 'plan' },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: ustRenk, paddingTop: kenar.top }}>
      <StatusBar style={d.ekran === 'ara' ? 'dark' : 'light'} />
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: renk.zemin }}>
        <Acik />
        <View style={{ flexDirection: 'row', backgroundColor: renk.kagit, borderTopWidth: 1, borderColor: renk.cizgi, paddingBottom: kenar.bottom }} accessibilityRole="tablist">
          {menu.map((m) => (
            <Pressable key={m.hedef} onPress={() => d.git(m.hedef)} accessibilityRole="tab" accessibilityState={{ selected: m.acik }}
              style={{ flex: 1, height: 64, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Ikon d={m.ikon} renk={m.acik ? renk.yesil : renk.soluk} />
              <Yazi boyut={14} agirlik={m.acik ? 'cokKalin' : 'orta'} renk={m.acik ? renk.yesil : renk.soluk}>{m.ad}</Yazi>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function App() {
  const [hazir, hata] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold, Overpass_900Black });
  const [acilis, setAcilis] = useState(true);
  if (!hazir && !hata) return null;
  return (
    <SafeAreaProvider>
      <DurumSaglayici><Govde /></DurumSaglayici>
      {acilis && <AcilisEkrani hazir={() => { SplashScreen.hideAsync().catch(() => {}); }} bitti={() => setAcilis(false)} />}
    </SafeAreaProvider>
  );
}
