import { Pressable, ScrollView, View } from 'react-native';
import { Ikon, ikonlar } from './Ikon';
import { AnaDugme } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { saatYaz } from './plan';
import { kategoriler, renk } from './tema';
import { iller, populerRotalar } from './veri';

const ilAdi = (id: string) => iller.find((i) => i.id === id)!.ad;

export function AraEkrani() {
  const d = useDurum();
  const saat = (fark: number) => d.setKalkis((d.kalkis + fark + 1440) % 1440);
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, gap: 20 }}>
      <View style={{ gap: 4 }}>
        <Yazi boyut={20} agirlik="siyah" renk={renk.yesil}>Yol Üstü</Yazi>
        <Yazi boyut={32} agirlik="siyah" accessibilityRole="header">Yolda nerede duralım?</Yazi>
      </View>

      <View style={{ backgroundColor: renk.yesil, borderRadius: 18, padding: 6 }}>
        <View style={{ borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 13, padding: 16, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, gap: 6 }}>
              {([['nereden', 'Nereden', d.rota.baslangic.ad], ['nereye', 'Nereye', d.rota.bitis.ad]] as const).map(([uc, etiket, ad]) => (
                <Pressable key={uc} onPress={() => d.sehirSor(uc)} accessibilityRole="button" accessibilityLabel={`${etiket}: ${ad}. Değiştir`}>
                  <Yazi boyut={14} renk="#FFFFFF">{etiket}</Yazi>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Yazi boyut={ad.length > 11 ? 24 : 30} agirlik="cokKalin" renk="#FFFFFF" style={{ lineHeight: 36 }}>{ad}</Yazi>
                    <Ikon d={ikonlar.asagi} renk="#FFFFFF" boyut={20} kalinlik={3} />
                  </View>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={d.yonDegistir} accessibilityRole="button" accessibilityLabel="Yönü değiştir"
              style={{ width: 52, height: 52, borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
              <Ikon d={ikonlar.degistir} renk="#FFFFFF" />
            </Pressable>
          </View>
          <View style={{ height: 2, backgroundColor: '#FFFFFF' }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Yazi boyut={16} agirlik="orta" renk="#FFFFFF">Kalkış saati</Yazi>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 8 }}>
              <Pressable onPress={() => saat(-15)} accessibilityRole="button" accessibilityLabel="15 dakika erken" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ikon d={ikonlar.eksi} renk={renk.yesil} boyut={20} kalinlik={3} />
              </Pressable>
              <Yazi boyut={18} agirlik="kalin" style={{ minWidth: 52, textAlign: 'center' }}>{saatYaz(d.kalkis)}</Yazi>
              <Pressable onPress={() => saat(15)} accessibilityRole="button" accessibilityLabel="15 dakika geç" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ikon d={ikonlar.arti} renk={renk.yesil} boyut={20} kalinlik={3} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <Yazi boyut={18} agirlik="cokKalin" accessibilityRole="header">Önce ne arıyorsun?</Yazi>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {kategoriler.map((k) => {
            const acik = d.kategori === k.id;
            const on = acik ? '#FFFFFF' : k.renk;
            return (
              <Pressable key={k.id} onPress={() => d.setKategori(k.id)} accessibilityRole="button" accessibilityState={{ selected: acik }}
                style={{ flex: 1, height: 92, borderRadius: 14, borderWidth: 2, borderColor: k.renk, backgroundColor: acik ? k.renk : renk.kagit, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Ikon d={k.ikon} renk={on} boyut={28} kalinlik={2} />
                <Yazi agirlik="kalin" renk={on}>{k.ad}</Yazi>
              </Pressable>
            );
          })}
        </View>
      </View>

      <AnaDugme yazi="Molaları göster" bas={() => d.git('rota')} />

      <View>
        <Yazi boyut={18} agirlik="cokKalin" accessibilityRole="header">Çok gidilen yollar</Yazi>
        {populerRotalar.map(([a, b], i) => (
          <Pressable key={a + b} onPress={() => d.rotaSec(a, b)} accessibilityRole="button"
            style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: i ? 1 : 0, borderColor: renk.cizgi }}>
            <Yazi boyut={16} agirlik="orta">{ilAdi(a)} – {ilAdi(b)}</Yazi>
            <Ikon d={ikonlar.ileri} renk={renk.yesil} boyut={20} kalinlik={2.6} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
