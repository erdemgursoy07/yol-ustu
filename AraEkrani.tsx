import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Harita } from './Harita';
import { ikonlar } from './Ikon';
import { Dugme, Hap, KucukDugme, Levha, SaatSecici, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { bugun, gunEkle, gunYaz, tatil } from './gun';
import { saatYaz } from './plan';
import { renk } from './tema';

export function AraEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(406);
  const uclar = [
    { uc: 'nereden' as const, etiket: 'Nereden', ad: d.rota.baslangic.ad, renk: renk.yazi },
    { uc: 'nereye' as const, etiket: 'Nereye', ad: d.rota.bitis.ad, renk: renk.turuncu },
  ];
  const [bu, yarin] = [bugun(), gunEkle(bugun(), 1)];
  const baskaGun = d.tarih > yarin;
  const bayram = tatil(d.tarih);
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} />
      <UstSerit
        sol={<Hap stil={{ flexDirection: 'row', gap: 10, paddingLeft: 7 }}>
          <Image source={require('./icon.png')} style={{ width: 38, height: 38, borderRadius: 10 }} accessibilityIgnoresInvertColors />
          <Yazi boyut={20} agirlik="siyah" accessibilityRole="header">Yol Üstü</Yazi>
        </Hap>}
        orta={<View style={{ flex: 1, alignItems: 'flex-end' }}>
          <Yuvarlak ad="Nasıl kullanılır?" bas={d.tanitimAc} golgeli><Yazi boyut={22} agirlik="siyah">?</Yazi></Yuvarlak>
        </View>}
        sag={<Pressable onPress={() => d.git('acim')} accessibilityRole="button">
          <Hap koyu><Yazi boyut={17} agirlik="cokKalin" renk="#FFFFFF">Acıktım</Yazi></Hap>
        </Pressable>} />
      <Levha olcul={setLevha}>
        <View style={{ backgroundColor: renk.gri, borderRadius: 22, paddingHorizontal: 18, paddingVertical: 4 }}>
          {uclar.map((u, i) => (
            <Pressable key={u.uc} onPress={() => d.sehirSor(u.uc)} accessibilityRole="button" accessibilityLabel={`${u.etiket}: ${u.ad}. Değiştir`}
              style={{ height: 66, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 5, borderColor: u.renk }} />
              <View style={{ flex: 1, height: 66, justifyContent: 'center', borderTopWidth: i ? 1 : 0, borderColor: '#DDE3E0' }}>
                <Yazi boyut={14} renk={renk.soluk}>{u.etiket}</Yazi>
                <Yazi boyut={u.ad.length > 12 ? 21 : 25} agirlik="siyah" style={{ lineHeight: 30 }}>{u.ad}</Yazi>
              </View>
            </Pressable>
          ))}
          <View style={{ position: 'absolute', right: 14, top: 43 }}>
            <Yuvarlak ikon={ikonlar.degistir} ad="Yönü değiştir" bas={d.yonDegistir} boyut={54} golgeli />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <KucukDugme yazi="Bugün" secili={d.tarih === bu} bas={() => d.setTarih(bu)} />
          <KucukDugme yazi="Yarın" secili={d.tarih === yarin} bas={() => d.setTarih(yarin)} />
          <KucukDugme yazi={baskaGun ? gunYaz(d.tarih) : 'Gün seç'} ad={baskaGun ? `${gunYaz(d.tarih)}, günü değiştir` : undefined} secili={baskaGun} bas={() => d.git('gun')} />
        </View>
        {bayram && <Yazi boyut={14} renk={renk.uyari} numberOfLines={1} style={{ marginTop: 8, textAlign: 'center' }}>{bayram}: saatler değişebilir, gitmeden ara</Yazi>}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 12, paddingLeft: 4 }}>
          <Yazi boyut={17} agirlik="kalin">Kalkış saati</Yazi>
          <SaatSecici saat={saatYaz(d.kalkis)} degistir={(f) => d.setKalkis((d.kalkis + f + 1440) % 1440)} />
        </View>
        <Dugme yazi="Molaları göster" bas={() => d.git('rota')} />
      </Levha>
    </>
  );
}
