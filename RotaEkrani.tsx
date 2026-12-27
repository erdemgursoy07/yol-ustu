import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Ikon, ikonlar } from './Ikon';
import { KategoriKutusu, KategoriSekmeleri, sayiYaz, YerSatiri } from './ortak';
import { TurkiyeHaritasi } from './TurkiyeHaritasi';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { sureYaz } from './plan';
import { kategoriBul, kategoriler, renk } from './tema';
import { enIyiler } from './veri';

/** "En iyi 3" ve "Yol şeridi" aynı üst başlığı paylaşır. */
export function RotaEkrani() {
  const d = useDurum();
  const sekmeler = [['rota', 'En iyi 3'], ['serit', 'Yol şeridi']] as const;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: renk.yesil, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
          <Yazi boyut={d.rota.baslangic.ad.length + d.rota.bitis.ad.length > 16 ? 20 : 24} agirlik="cokKalin" renk="#FFFFFF" accessibilityRole="header" style={{ flex: 1 }}>{d.rota.baslangic.ad} – {d.rota.bitis.ad}</Yazi>
          <Yazi boyut={14} renk="#FFFFFF" style={{ textAlign: 'right' }}>{sayiYaz(d.rota.km)} km{'\n'}~{sureYaz(d.rota.sureDk)}</Yazi>
        </View>
        <View style={{ flexDirection: 'row', borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 10, overflow: 'hidden' }} accessibilityRole="tablist">
          {sekmeler.map(([id, ad]) => {
            const acik = d.ekran === id;
            return (
              <Pressable key={id} onPress={() => d.git(id)} accessibilityRole="tab" accessibilityState={{ selected: acik }}
                style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: acik ? '#FFFFFF' : renk.yesil }}>
                <Yazi agirlik="kalin" renk={acik ? renk.yesil : '#FFFFFF'}>{ad}</Yazi>
              </Pressable>
            );
          })}
        </View>
      </View>
      {d.ekran === 'serit' ? <YolSeridi /> : <EnIyiUc />}
    </View>
  );
}

function EnIyiUc() {
  const d = useDurum();
  const [genislik, setGenislik] = useState(0);
  const yerler = useMemo(() => enIyiler(d.rota, d.kategori), [d.rota, d.kategori]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: renk.kagit }} onLayout={(e) => setGenislik(e.nativeEvent.layout.width)} stickyHeaderIndices={[1]}>
      <View>{genislik > 0 && <TurkiyeHaritasi rota={d.rota} yerler={yerler} genislik={genislik} yukseklik={300} ac={d.yerAc} />}</View>
      <KategoriSekmeleri secili={d.kategori} sec={d.setKategori} />
      <View style={{ paddingLeft: 20, paddingRight: 12, paddingTop: 6 }}>
        <Yazi boyut={14} renk={renk.soluk}>Bu yolun en iyi 3'ü{d.kategori === 'gezi' ? '.' : ", Google puanı ve yorum sayısına göre."}</Yazi>
        {yerler.map((y, i) => (
          <View key={y.id} style={{ borderBottomWidth: 1, borderColor: '#DCE3DE' }}>
            <YerSatiri yer={y} bas={() => d.yerAc(y)} bas2={() => d.planDegistir(y.id)} planda={d.plan.includes(y.id)}
              sol={<Yazi boyut={34} agirlik="siyah" renk={kategoriBul(y.kategori).renk} style={{ width: 24 }}>{i + 1}</Yazi>} />
          </View>
        ))}
        <Pressable onPress={() => d.git('aday')} accessibilityRole="button"
          style={{ height: 52, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Yazi agirlik="kalin" renk={renk.yesil}>Yoldaki diğer yerlere bak</Yazi>
          <Ikon d={ikonlar.ileri} renk={renk.yesil} boyut={22} kalinlik={2.6} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

function YolSeridi() {
  const d = useDurum();
  // İl başına her kategoriden, yola yakın en iyi yer.
  const gruplar = useMemo(() => d.rota.iller.map(({ il, km }) => ({
    il, km,
    yerler: kategoriler
      .map((k) => d.rota.yerler.filter((y) => y.il === il.id && y.kategori === k.id && y.sapmaDk <= 90).sort((a, b) => a.sira - b.sira)[0])
      .filter((y) => y !== undefined),
  })), [d.rota]);
  return (
    <ScrollView style={{ flex: 1 }}>
      <View style={{ paddingTop: 18, paddingRight: 16, paddingBottom: 24, paddingLeft: 70, gap: 18, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: 22, top: 0, bottom: 0, width: 28, backgroundColor: renk.asfalt }}>
          {Array.from({ length: gruplar.length * 9 + 4 }, (_, i) => (
            <View key={i} style={{ position: 'absolute', top: i * 32, left: 12, width: 4, height: 16, backgroundColor: '#FFFFFF' }} />
          ))}
        </View>
        {gruplar.map((g) => (
          <View key={g.il.id} style={{ gap: 6 }}>
            <View style={{ position: 'absolute', left: -46, top: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 6, borderColor: renk.yesil }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: renk.yesil, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }}>
              <Yazi boyut={18} agirlik="cokKalin" renk="#FFFFFF" accessibilityRole="header">{g.il.ad}</Yazi>
              <Yazi agirlik="kalin" renk="#FFFFFF">{g.km === 0 ? 'Başlangıç' : `~${g.km}. km`}</Yazi>
            </View>
            {g.yerler.map((y) => (
              <Pressable key={y.id} onPress={() => d.yerAc(y)} accessibilityRole="button"
                style={{ backgroundColor: renk.kagit, borderRadius: 10, padding: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 11 }}>
                <KategoriKutusu kategori={y.kategori} />
                <View style={{ flex: 1 }}>
                  <Yazi agirlik="cokKalin">{y.ad}</Yazi>
                  <Yazi boyut={14} renk={renk.soluk}>{y.ozet === 'Merkez' ? 'Şehir merkezi' : y.ozet}</Yazi>
                </View>
                <Yazi boyut={14} agirlik="kalin">+{y.sapmaDk} dk</Yazi>
              </Pressable>
            ))}
          </View>
        ))}
        <Yazi boyut={14} renk={renk.soluk}>Sağdaki süre, otoyoldan sapmanın yola eklediği yaklaşık dakika.</Yazi>
      </View>
    </ScrollView>
  );
}
