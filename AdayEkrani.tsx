import { useMemo } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { Ikon, ikonlar } from './Ikon';
import { KategoriSekmeleri, YerSatiri } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { kategoriBul, renk } from './tema';
import { enIyiler } from './veri';

/** İlk 3'e girmeyen ama yola yakın olan bütün yerler, yol sırasında. */
export function AdayEkrani() {
  const d = useDurum();
  const yerler = useMemo(() => {
    const ilkUc = new Set(enIyiler(d.rota, d.kategori).map((y) => y.id));
    return d.rota.yerler.filter((y) => y.kategori === d.kategori && !ilkUc.has(y.id) && y.sapmaDk <= 90);
  }, [d.rota, d.kategori]);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: renk.yesil, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 18, gap: 4 }}>
        <Pressable onPress={d.geri} accessibilityRole="button" accessibilityLabel="Geri" style={{ width: 44, height: 44, marginLeft: -8, alignItems: 'center', justifyContent: 'center' }}>
          <Ikon d={ikonlar.geri} renk="#FFFFFF" boyut={28} kalinlik={2.6} />
        </Pressable>
        <Yazi boyut={28} agirlik="siyah" renk="#FFFFFF" accessibilityRole="header">Yoldaki diğer yerler</Yazi>
        <Yazi boyut={16} renk="#FFFFFF">{d.rota.baslangic.ad} – {d.rota.bitis.ad}, yol sırasında {yerler.length} yer</Yazi>
      </View>
      <KategoriSekmeleri secili={d.kategori} sec={d.setKategori} />
      <FlatList data={yerler} keyExtractor={(y) => y.id} extraData={d.plan} contentContainerStyle={{ padding: 16, gap: 10 }}
        ListEmptyComponent={<Yazi boyut={16}>Bu yolda başka yer yok.</Yazi>}
        renderItem={({ item: y }) => (
          <View style={{ backgroundColor: renk.kagit, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
            <YerSatiri yer={y} bas={() => d.yerAc(y)} bas2={() => d.planDegistir(y.id)} planda={d.plan.includes(y.id)}
              sol={<View style={{ width: 44 }}><Yazi boyut={20} agirlik="siyah" renk={kategoriBul(y.kategori).renk}>{y.km}</Yazi><Yazi boyut={14} renk={renk.soluk}>km</Yazi></View>} />
          </View>
        )} />
    </View>
  );
}
