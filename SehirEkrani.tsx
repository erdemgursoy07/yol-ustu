import { useMemo, useState } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';
import { Harita } from './Harita';
import { ikonlar } from './Ikon';
import { Levha, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { renk } from './tema';
import { cokSecilenler, iller } from './veri';

// "igdir", "IĞDIR" ve "Iğdır" aynı sonucu versin.
const sade = (s: string) =>
  s.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const sirali = [...iller].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
const harfler = [...new Set(sirali.map((i) => i.ad[0]))];
const KISA: Record<string, string> = { kahramanmaras: 'K.maraş', afyonkarahisar: 'Afyon' };

export function SehirEkrani() {
  const d = useDurum();
  const [aranan, setAranan] = useState('');
  const [harf, setHarf] = useState<string | null>(null);
  const q = sade(aranan.trim());
  const liste = useMemo(() => {
    if (q) return sirali.filter((i) => sade(i.ad).includes(q)).sort((a, b) => Number(sade(b.ad).startsWith(q)) - Number(sade(a.ad).startsWith(q))).slice(0, 12);
    if (harf) return sirali.filter((i) => i.ad[0] === harf);
    return cokSecilenler.map((id) => iller.find((i) => i.id === id)!);
  }, [q, harf]);
  const secili = d.secilenUc === 'nereden' ? d.rota.baslangic.id : d.rota.bitis.id;
  const alcak = d.boyut.h < 720;
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={0} alt={d.boyut.h * 0.5} />
      <Levha tam>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Yazi boyut={26} agirlik="siyah" accessibilityRole="header">{d.secilenUc === 'nereden' ? 'Nereden çıkıyorsun?' : 'Nereye gidiyorsun?'}</Yazi>
          <Yuvarlak ikon={ikonlar.carpi} ad="Kapat" bas={d.geri} boyut={46} zemin={renk.gri} />
        </View>
        <TextInput value={aranan} onChangeText={setAranan} placeholder="Şehir yaz" placeholderTextColor={renk.soluk} accessibilityLabel="Şehir ara"
          autoCorrect={false} returnKeyType="done" onSubmitEditing={() => q && liste[0] && d.sehirSec(liste[0].id)}
          style={{ height: 56, marginVertical: 14, borderRadius: 20, borderWidth: 2, borderColor: renk.yazi, paddingHorizontal: 20, fontSize: 19, fontFamily: 'Overpass_600SemiBold', color: renk.yazi }} />
        {!q && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
            {harfler.map((h) => (
              <Pressable key={h} onPress={() => { Keyboard.dismiss(); setHarf(h === harf ? null : h); }} accessibilityRole="button" accessibilityLabel={`${h} harfi`} accessibilityState={{ selected: h === harf }}
                style={{ width: (d.boyut.w - 40 - 36) / 7 - 0.1, height: alcak ? 40 : 46, borderRadius: 14, backgroundColor: h === harf ? renk.turuncu : renk.gri, alignItems: 'center', justifyContent: 'center' }}>
                <Yazi boyut={19} agirlik="cokKalin">{h}</Yazi>
              </Pressable>
            ))}
          </View>
        )}
        {!liste.length && <Yazi boyut={16}>Böyle bir il bulamadık. İl adını yazmayı dene.</Yazi>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {liste.map((i) => {
            const acik = i.id === secili;
            return (
              <Pressable key={i.id} onPress={() => { Keyboard.dismiss(); d.sehirSec(i.id); }} accessibilityRole="button" accessibilityLabel={i.ad} accessibilityState={{ selected: acik }}
                style={{ width: (d.boyut.w - 40 - 16) / 3 - 0.1, height: alcak ? 46 : 56, borderRadius: 16, borderWidth: 2, borderColor: acik ? renk.turuncu : renk.cizgi, backgroundColor: acik ? renk.turuncuAcik : renk.kagit, alignItems: 'center', justifyContent: 'center' }}>
                <Yazi boyut={16} agirlik="cokKalin" numberOfLines={1}>{KISA[i.id] ?? i.ad}</Yazi>
              </Pressable>
            );
          })}
        </View>
      </Levha>
    </>
  );
}
