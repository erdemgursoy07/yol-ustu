import { Linking, Pressable, ScrollView, View } from 'react-native';
import { Ikon, ikonlar } from './Ikon';
import { AnaDugme, puanYaz, sayiYaz } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { appleYer, googleYer } from './haritaLinki';
import { acikMi, gunSaati, molasizVaris, saatYaz, saatYazisi, sureYaz } from './plan';
import { kategoriBul, renk } from './tema';
import { googleBilgisi, iller } from './veri';

export function DetayEkrani() {
  const d = useDurum();
  const y = d.yer;
  const g = googleBilgisi(y.id);
  const k = kategoriBul(y.kategori);
  const planda = d.plan.includes(y.id);
  const varis = molasizVaris(y, d.kalkis);
  const lezzet = iller.find((i) => i.id === y.il)!.lezzet;

  // JavaScript haftayı pazardan, bizim veri pazartesiden başlatır.
  const saat = gunSaati(g, new Date().getDay() + 6 + Math.floor(varis / 1440));
  const durum = acikMi(varis, saat);
  const not = y.molaDk === null ? 'Oda durumunu ve fiyatı yola çıkmadan sor.'
    : durum === 'acik' ? 'Vardığında açık.'
    : durum === 'erken' && saat ? `O saatte kapalı, ${saatYaz(saat[0])} gibi açılıyor. Kalkışı kaydırmayı düşün.`
    : durum === 'gec' ? 'O saatte kapalı ya da kapanmak üzere. Daha erken çıkman gerekir.'
    : durum === 'kapali' ? 'Vardığın gün kapalı. Başka bir yer seç.'
    : 'Açık olup olmadığını gitmeden haritadan kontrol et.';

  const neden = y.neden ?? (y.kategori === 'gezi' ? `${y.ozet[0].toLocaleUpperCase('tr')}${y.ozet.slice(1)}. ${y.sapmaDk <= 20 ? 'Yola çok yakın, kısa bir mola için ideal.' : 'Yoldan biraz sapar, vaktin varsa uğra.'}`
    : y.kategori === 'yemek' ? `${y.ilAd} ${lezzet} ile meşhur. Burası Google'da ${sayiYaz(g?.yorum ?? 0)} yorumla ${puanYaz(g?.puan ?? 0)} puan almış.`
    : `Yolu bölmek için ${y.ilAd} iyi bir nokta. Google'da ${sayiYaz(g?.yorum ?? 0)} yorumla ${puanYaz(g?.puan ?? 0)} puan almış.`);
  const bilgiler = [
    ['Google puanı', g ? `${puanYaz(g.puan)} (${sayiYaz(g.yorum)})` : "Google'a bak"],
    ['Çalışma saatleri', y.molaDk === null ? '24 saat' : saatYazisi(saat)],
    ['Yoldan sapma', `~${y.sapmaDk} dk`],
    ['Önerilen mola', y.molaDk === null ? '1 gece' : sureYaz(y.molaDk)],
  ];

  return (
    <ScrollView style={{ flex: 1 }}>
      <View style={{ backgroundColor: k.renk, padding: 6 }}>
        <View style={{ borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 13, minHeight: 190, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16, justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={d.geri} accessibilityRole="button" accessibilityLabel="Geri" style={{ width: 44, height: 44, marginLeft: -8, alignItems: 'center', justifyContent: 'center' }}>
              <Ikon d={ikonlar.geri} renk="#FFFFFF" boyut={28} kalinlik={2.6} />
            </Pressable>
            <Ikon d={k.ikon} renk="#FFFFFF" boyut={64} kalinlik={1.7} />
          </View>
          <View style={{ gap: 6 }}>
            <Yazi boyut={28} agirlik="siyah" renk="#FFFFFF" accessibilityRole="header">{y.ad}</Yazi>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Yazi boyut={17} agirlik="kalin" renk="#FFFFFF">{y.ilAd}{y.kategori !== 'gezi' && y.ozet !== 'Merkez' ? `, ${y.ozet}` : ''}</Yazi>
              <Yazi boyut={17} agirlik="kalin" renk="#FFFFFF">~{y.km}. km</Yazi>
            </View>
          </View>
        </View>
      </View>

      <View style={{ padding: 20, gap: 16 }}>
        <View style={{ gap: 4 }}>
          <Yazi boyut={18} agirlik="cokKalin" accessibilityRole="header">Neden burada durmalı?</Yazi>
          <Yazi boyut={16}>{neden}</Yazi>
        </View>
        <View style={{ backgroundColor: renk.kagit, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 }}>
          <Yazi agirlik="cokKalin">Molasız gidersen {saatYaz(varis)} gibi buradasın</Yazi>
          <Yazi renk={renk.soluk}>{not}</Yazi>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
          {bilgiler.map(([ad, deger]) => (
            <View key={ad} style={{ width: '50%' }}>
              <Yazi boyut={14} renk={renk.soluk}>{ad}</Yazi>
              <Yazi boyut={18} agirlik="cokKalin">{deger}</Yazi>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[['Google Haritalar', googleYer(y)], ['Apple Haritalar', appleYer(y)]].map(([ad, link]) => (
            <Pressable key={ad} onPress={() => Linking.openURL(link)} accessibilityRole="link"
              style={{ flex: 1, minHeight: 48, borderWidth: 2, borderColor: renk.yazi, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
              <Yazi agirlik="kalin">{ad}</Yazi>
            </Pressable>
          ))}
        </View>
        <AnaDugme yazi={planda ? 'Planda, çıkar' : 'Plana ekle'} bas={() => d.planDegistir(y.id)} cizgili={planda} zemin={renk.yesil} />
      </View>
    </ScrollView>
  );
}
