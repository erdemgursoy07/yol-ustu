import { Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold, Overpass_900Black, useFonts } from '@expo-google-fonts/overpass';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DurumSaglayici, useDurum } from './durum';
import { AcimEkrani } from './AcimEkrani';
import { AcilisEkrani } from './AcilisEkrani';
import { AlEkrani } from './AlEkrani';
import { AraEkrani } from './AraEkrani';
import { DetayEkrani } from './DetayEkrani';
import { GunEkrani } from './GunEkrani';
import { HavaEkrani } from './HavaEkrani';
import { PlanEkrani } from './PlanEkrani';
import { RotaEkrani } from './RotaEkrani';
import { SehirEkrani } from './SehirEkrani';
import { TanitimEkrani } from './TanitimEkrani';
import { renk } from './tema';
import type { Ekran } from './tipler';

// Yazı tipleri yüklenene kadar telefonun kendi açılış resmi kalsın.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Tarayıcıda iki parmakla ya da çift dokunarak yakınlaştırmayı kapat. Telefon uygulamasında zaten yok.
if (Platform.OS === 'web') {
  document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  const stil = document.createElement('style');
  // Ana ekrana eklenince harita telefonun saat çubuğunun altına kadar uzansın.
  stil.textContent = `*{touch-action:pan-x pan-y !important} html,body{background:${renk.deniz};overscroll-behavior:none} @media (display-mode:standalone){html,body,#root{height:100vh !important}}`;
  document.head.appendChild(stil);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
}

const ekranlar: Record<Ekran, () => React.JSX.Element> = {
  ara: AraEkrani, sehir: SehirEkrani, rota: RotaEkrani, detay: DetayEkrani, plan: PlanEkrani, acim: AcimEkrani, gun: GunEkrani, hava: HavaEkrani, al: AlEkrani,
};

function Govde() {
  const { ekran, tanitim } = useDurum();
  if (tanitim) return <TanitimEkrani />;
  const Acik = ekranlar[ekran];
  return <Acik key={ekran} />;
}

/** Ana ekrana eklenen web sürümünde saat ve pil beyaz yazılır; okunsunlar diye arkaları hafif koyulaşır. */
function SaatCubugu() {
  const { top } = useSafeAreaInsets();
  if (Platform.OS !== 'web' || !top) return null;
  const anaEkranda = 'standalone' in navigator ? navigator.standalone : window.matchMedia('(display-mode: standalone)').matches;
  if (!anaEkranda) return null;
  return <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, height: top + 14 }, { backgroundImage: 'linear-gradient(rgba(16,35,27,0.62), rgba(16,35,27,0.4) 60%, rgba(16,35,27,0))' } as object]} />;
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
      <SaatCubugu />
      {acilis && <AcilisEkrani hazir={() => { SplashScreen.hideAsync().catch(() => {}); }} bitti={() => setAcilis(false)} />}
    </SafeAreaProvider>
  );
}
