// Birden çok ekranda kullanılan küçük parçalar.
import type { ReactNode } from 'react';
import { Linking, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { renk } from './tema';
import { Ikon, ikonlar } from './Ikon';
import { Yazi } from './Yazi';

export const sayiYaz = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const puanYaz = (n: number) => n.toFixed(1).replace('.', ',');

const golge: ViewStyle = { boxShadow: '0 6px 24px rgba(16,35,27,0.16)' };

/** Dış bağlantı. Tarayıcıda gerçek bir link olur, telefonda ilgili uygulamayı açar. */
export const baglanti = (url: string) =>
  Platform.OS === 'web'
    ? ({ href: url, hrefAttrs: { target: 'blank', rel: 'noopener' } } as object)
    : { onPress: () => { Linking.openURL(url).catch(() => {}); } };

interface DugmeProps { yazi: string; ikon?: string; bas?: () => void; link?: string; tur?: 'ana' | 'koyu' | 'sade'; stil?: StyleProp<ViewStyle>; boy?: number }

export function Dugme({ yazi, ikon, bas, link, tur = 'ana', stil, boy = 58 }: DugmeProps) {
  const zemin = tur === 'ana' ? renk.turuncu : tur === 'koyu' ? renk.yazi : renk.gri;
  const on = tur === 'koyu' ? '#FFFFFF' : renk.yazi;
  return (
    <Pressable {...(link ? baglanti(link) : { onPress: bas })} accessibilityRole={link ? 'link' : 'button'}
      style={({ pressed }) => [{ height: boy, borderRadius: 20, backgroundColor: zemin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12, opacity: pressed ? 0.8 : 1 }, stil]}>
      {ikon && <Ikon d={ikon} renk={on} boyut={22} kalinlik={2.8} />}
      <Yazi boyut={boy > 54 ? 19 : 16} agirlik="cokKalin" renk={on} numberOfLines={1}>{yazi}</Yazi>
    </Pressable>
  );
}

/** Yuvarlak, sadece ikonlu düğme. */
export function Yuvarlak({ ikon, ad, bas, link, boyut = 52, zemin = renk.kagit, golgeli, children }: { ikon?: string; ad: string; bas?: () => void; link?: string; boyut?: number; zemin?: string; golgeli?: boolean; children?: ReactNode }) {
  return (
    <Pressable {...(link ? baglanti(link) : { onPress: bas })} accessibilityRole={link ? 'link' : 'button'} accessibilityLabel={ad} hitSlop={4}
      style={({ pressed }) => [{ width: boyut, height: boyut, borderRadius: boyut / 2, backgroundColor: zemin, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 }, golgeli && golge]}>
      {ikon ? <Ikon d={ikon} renk={renk.yazi} boyut={boyut > 48 ? 24 : 20} kalinlik={2.8} /> : children}
    </Pressable>
  );
}

/** Haritanın üstündeki şerit. */
export function UstSerit({ sol, orta, sag }: { sol: ReactNode; orta?: ReactNode; sag?: ReactNode }) {
  const kenar = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, top: kenar.top + 14, flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
      {sol}{orta}{sag}
    </View>
  );
}

export const Hap = ({ children, koyu, stil }: { children: ReactNode; koyu?: boolean; stil?: StyleProp<ViewStyle> }) => (
  <View style={[{ height: 52, borderRadius: 26, backgroundColor: koyu ? renk.yazi : renk.kagit, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18 }, golge, stil]}>{children}</View>
);

export function RotaBasligi({ ad, alt, bas }: { ad: string; alt: string; /** Verilirse başlık günü değiştirme düğmesi olur. */ bas?: () => void }) {
  if (bas) {
    return (
      <Pressable onPress={bas} accessibilityRole="button" accessibilityLabel={`${ad}, ${alt}. Günü değiştir`} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.7 : 1 })}>
        <Hap stil={{ paddingHorizontal: 10, flexDirection: 'row', gap: 8 }}>
          <Ikon d={ikonlar.takvim} renk={renk.yazi} boyut={20} kalinlik={2.1} />
          <View style={{ flexShrink: 1 }}>
            <Yazi boyut={ad.length > 20 ? 14 : 17} agirlik="siyah" numberOfLines={1}>{ad}</Yazi>
            <Yazi boyut={14} renk={renk.soluk} numberOfLines={1}>{alt}</Yazi>
          </View>
        </Hap>
      </Pressable>
    );
  }
  return (
    <Hap stil={{ flex: 1, paddingHorizontal: 8 }}>
      <Yazi boyut={ad.length > 20 ? 14 : 17} agirlik="siyah" numberOfLines={1} accessibilityRole="header">{ad}</Yazi>
      <Yazi boyut={14} renk={renk.soluk} numberOfLines={1}>{alt}</Yazi>
    </Hap>
  );
}

/** Ekranın altındaki beyaz levha. Boyunu haritaya bildirir. */
export function Levha({ children, olcul, tam }: { children: ReactNode; olcul?: (h: number) => void; tam?: boolean }) {
  const kenar = useSafeAreaInsets();
  return (
    <View onLayout={(e) => olcul?.(e.nativeEvent.layout.height)}
      style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: renk.kagit, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 20, paddingTop: 14, paddingBottom: Math.max(18, kenar.bottom + 6) }, tam && { top: kenar.top + 60 }, golge]}>
      <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#D6DDD9', marginBottom: 14 }} />
      {children}
    </View>
  );
}

export function SaatSecici({ saat, degistir }: { saat: string; degistir: (fark: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Yuvarlak ikon={ikonlar.eksi} ad="15 dakika erken" bas={() => degistir(-15)} boyut={46} zemin={renk.gri} />
      <Yazi boyut={25} agirlik="siyah" style={{ width: 82, textAlign: 'center' }}>{saat}</Yazi>
      <Yuvarlak ikon={ikonlar.arti} ad="15 dakika geç" bas={() => degistir(15)} boyut={46} zemin={renk.gri} />
    </View>
  );
}

/** Ekrana sığmayan listeler için sayfa düğmeleri. */
export function Sayfalar({ sayfa, toplam, degistir, ad }: { sayfa: number; toplam: number; degistir: (s: number) => void; ad: string }) {
  if (toplam < 2) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 10 }}>
      <Yuvarlak ikon={ikonlar.sol} ad={`Önceki ${ad}`} bas={() => degistir(Math.max(0, sayfa - 1))} boyut={42} zemin={renk.gri} />
      <Yazi agirlik="kalin">{sayfa + 1} / {toplam}</Yazi>
      <Yuvarlak ikon={ikonlar.sag} ad={`Sonraki ${ad}`} bas={() => degistir(Math.min(toplam - 1, sayfa + 1))} boyut={42} zemin={renk.gri} />
    </View>
  );
}

/** Yan yana duran küçük düğmeler. */
export const KucukDugme = ({ yazi, ikon, bas, uyari, secili, ad }: { yazi: string; ikon?: string; bas: () => void; uyari?: boolean; secili?: boolean; ad?: string }) => (
  <Pressable onPress={bas} accessibilityRole="button" accessibilityLabel={ad ?? yazi} aria-selected={secili}
    style={({ pressed }) => ({ flex: 1, height: 46, borderRadius: 16, borderWidth: 2, borderColor: uyari || secili ? renk.turuncu : renk.cizgi, backgroundColor: uyari || secili ? renk.turuncuAcik : renk.kagit, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, opacity: pressed ? 0.7 : 1 })}>
    {ikon && <Ikon d={ikon} renk={renk.yazi} boyut={20} kalinlik={2.1} />}
    <Yazi boyut={15} agirlik="cokKalin" numberOfLines={1} style={{ flexShrink: 1 }}>{yazi}</Yazi>
  </Pressable>
);
