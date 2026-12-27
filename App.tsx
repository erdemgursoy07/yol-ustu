import { Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold, Overpass_900Black, useFonts } from '@expo-google-fonts/overpass';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DurumSaglayici, useDurum } from './durum';
import { AcimEkrani } from './AcimEkrani';
import { AcilisEkrani } from './AcilisEkrani';
import { AraEkrani } from './AraEkrani';
import { DetayEkrani } from './DetayEkrani';
import { PlanEkrani } from './PlanEkrani';
import { RotaEkrani } from './RotaEkrani';
import { SehirEkrani } from './SehirEkrani';
import { renk } from './tema';
import type { Ekran } from './tipler';

// Yazı tipleri yüklenene kadar telefonun kendi açılış resmi kalsın.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Tarayıcıda iki parmakla ya da çift dokunarak yakınlaştırmayı kapat. Telefon uygulamasında zaten yok.
if (Platform.OS === 'web') {
  document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
  const stil = document.createElement('style');
  stil.textContent = '*{touch-action:pan-x pan-y !important}';
  document.head.appendChild(stil);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
}

const ekranlar: Record<Ekran, () => React.JSX.Element> = {
  ara: AraEkrani, sehir: SehirEkrani, rota: RotaEkrani, detay: DetayEkrani, plan: PlanEkrani, acim: AcimEkrani,
};

function Govde() {
  const { ekran } = useDurum();
  const Acik = ekranlar[ekran];
  return <Acik key={ekran} />;
}

export default function App() {
  const [hazir, hata] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold, Overpass_900Black });
  const [boyut, setBoyut] = useState({ w: 0, h: 0 });
  const [acilis, setAcilis] = useState(true);
  if (!hazir && !hata) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: renk.deniz, alignItems: 'center' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 520, overflow: 'hidden' }} onLayout={(e) => setBoyut({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
          {boyut.w > 0 && <DurumSaglayici boyut={boyut}><Govde /></DurumSaglayici>}
        </View>
      </View>
      {acilis && <AcilisEkrani hazir={() => { SplashScreen.hideAsync().catch(() => {}); }} bitti={() => setAcilis(false)} />}
    </SafeAreaProvider>
  );
}
