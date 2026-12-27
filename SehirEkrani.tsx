import { useMemo, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { Ikon, ikonlar } from './Ikon';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { renk } from './tema';
import { iller } from './veri';

// "igdir", "IĞDIR" ve "Iğdır" aynı sonucu versin.
const sade = (s: string) =>
  s.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const sirali = [...iller].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));

export function SehirEkrani() {
  const d = useDurum();
  const [aranan, setAranan] = useState('');
  const liste = useMemo(() => {
    const q = sade(aranan.trim());
    const uyan = sirali.filter((i) => sade(i.ad).includes(q));
    return uyan.sort((a, b) => Number(sade(b.ad).startsWith(q)) - Number(sade(a.ad).startsWith(q)));
  }, [aranan]);
  const secili = d.secilenUc === 'nereden' ? d.rota.baslangic.id : d.rota.bitis.id;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: renk.yesil, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Pressable onPress={d.geri} accessibilityRole="button" accessibilityLabel="Geri" style={{ width: 44, height: 44, marginLeft: -8, alignItems: 'center', justifyContent: 'center' }}>
            <Ikon d={ikonlar.geri} renk="#FFFFFF" boyut={28} kalinlik={2.6} />
          </Pressable>
          <Yazi boyut={24} agirlik="siyah" renk="#FFFFFF" accessibilityRole="header">{d.secilenUc === 'nereden' ? 'Nereden çıkıyorsun?' : 'Nereye gidiyorsun?'}</Yazi>
        </View>
        <TextInput value={aranan} onChangeText={setAranan} placeholder="Şehir ara" placeholderTextColor={renk.soluk} accessibilityLabel="Şehir ara"
          autoCorrect={false} returnKeyType="done" onSubmitEditing={() => aranan.trim() && liste[0] && d.sehirSec(liste[0].id)}
          style={{ height: 50, borderRadius: 12, backgroundColor: '#FFFFFF', paddingHorizontal: 16, fontSize: 18, fontFamily: 'Overpass_600SemiBold', color: renk.yazi }} />
      </View>
      <FlatList data={liste} keyExtractor={(i) => i.id} keyboardShouldPersistTaps="handled" initialNumToRender={20}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 8 }}
        ListEmptyComponent={<Yazi boyut={16} style={{ paddingVertical: 16 }}>Böyle bir il bulamadık. İl adını yazmayı dene.</Yazi>}
        renderItem={({ item }) => (
          <Pressable onPress={() => d.sehirSec(item.id)} accessibilityRole="button" accessibilityState={{ selected: item.id === secili }}
            style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: renk.cizgi }}>
            <View>
              <Yazi boyut={18} agirlik="cokKalin">{item.ad}</Yazi>
              <Yazi boyut={14} renk={renk.soluk}>{item.lezzet}</Yazi>
            </View>
            {item.id === secili && <Ikon d={ikonlar.tik} renk={renk.yesil} boyut={24} kalinlik={3} />}
          </Pressable>
        )} />
    </View>
  );
}
