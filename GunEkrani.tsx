// Yola çıkılacak gün ve saat.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Harita } from './Harita';
import { ikonlar } from './Ikon';
import { Dugme, Levha, SaatSecici, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { ayEkle, ayGunleri, ayYaz, bugun, GUNLER, gunSay, gunYaz, tatil } from './gun';
import { saatYaz } from './plan';
import { renk } from './tema';

const EN_FAZLA = 365;

export function GunEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(520);
  const [ay, setAy] = useState(`${d.tarih.slice(0, 7)}-01`);
  const en = (d.boyut.w - 40) / 7 - 0.1;
  const boy = d.boyut.h < 720 ? 40 : 46;
  const donus = d.yon === 'donus';
  const bayram = tatil(d.tarih);
  // Dönüşe henüz mola eklenmediyse kapatmak dönüşten vazgeçmektir.
  const yeniDonus = donus && !d.plan.length;
  const vazgec = () => { if (yeniDonus) d.donusSil(); d.geri(); };
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={0} alt={levha} />
      <Levha olcul={setLevha}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Yazi boyut={25} agirlik="siyah" accessibilityRole="header">{donus ? 'Ne zaman dönüyorsun?' : 'Ne zaman gidiyorsun?'}</Yazi>
          <Yuvarlak ikon={ikonlar.carpi} ad={yeniDonus ? 'Dönüş planından vazgeç' : 'Kapat'} bas={vazgec} boyut={44} zemin={renk.gri} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          {ay.slice(0, 7) > d.enErken.slice(0, 7) ? <Yuvarlak ikon={ikonlar.sol} ad="Önceki ay" bas={() => setAy(ayEkle(ay, -1))} boyut={44} zemin="transparent" /> : <View style={{ width: 44 }} />}
          <Yazi boyut={18} agirlik="cokKalin">{ayYaz(ay)}</Yazi>
          {gunSay(bugun(), ayEkle(ay, 1)) <= EN_FAZLA ? <Yuvarlak ikon={ikonlar.sag} ad="Sonraki ay" bas={() => setAy(ayEkle(ay, 1))} boyut={44} zemin="transparent" /> : <View style={{ width: 44 }} />}
        </View>
        <View style={{ flexDirection: 'row' }}>
          {GUNLER.map((g) => <Yazi key={g} boyut={14} renk={renk.soluk} style={{ width: en, textAlign: 'center' }}>{g}</Yazi>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', height: boy * 6 }}>
          {ayGunleri(ay).map((g, i) => {
            if (!g) return <View key={i} style={{ width: en, height: boy }} />;
            const kapali = g < d.enErken || gunSay(bugun(), g) > EN_FAZLA;
            const on = g === d.tarih;
            const ozel = tatil(g);
            return (
              <Pressable key={g} disabled={kapali} onPress={() => d.setTarih(g)} accessibilityRole="button" aria-selected={on}
                accessibilityLabel={`${Number(g.slice(8))} ${ayYaz(g)}${ozel ? `, ${ozel}` : ''}`}
                style={{ width: en, height: boy, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: boy - 2, height: boy - 2, borderRadius: boy / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? renk.turuncu : 'transparent', borderWidth: g === bugun() && !on ? 2 : 0, borderColor: renk.cizgi }}>
                  <Yazi boyut={17} agirlik={on ? 'siyah' : 'kalin'} renk={kapali ? '#B4BFB9' : ozel && !on ? renk.uyari : renk.yazi}>{Number(g.slice(8))}</Yazi>
                </View>
              </Pressable>
            );
          })}
        </View>
        <Yazi renk={bayram ? renk.uyari : renk.soluk} numberOfLines={1} style={{ textAlign: 'center' }}>
          {bayram ? `${bayram}: saatler değişebilir, gitmeden ara` : `Yerler ${gunYaz(d.tarih).toLocaleLowerCase('tr') === 'bugün' ? 'bugünün' : 'o günün'} saatlerine göre çıkar`}
        </Yazi>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 10 }}>
          <Yazi boyut={17} agirlik="kalin">Kalkış saati</Yazi>
          <SaatSecici saat={saatYaz(d.kalkis)} degistir={(f) => d.setKalkis((d.kalkis + f + 1440) % 1440)} />
        </View>
        <Dugme yazi={yeniDonus ? 'Dönüş molalarını seç' : 'Tamam'} bas={() => (yeniDonus ? d.git('rota') : d.geri())} />
      </Levha>
    </>
  );
}
