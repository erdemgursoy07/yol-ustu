import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Harita } from './Harita';
import { Ikon, ikonlar } from './Ikon';
import { Dugme, Levha, puanYaz, RotaBasligi, sayiYaz, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { molasizVaris, saatYaz, sureYaz } from './plan';
import { kategoriBul, kategoriler, renk } from './tema';
import { degeri, enIyiler, googleBilgisi } from './veri';
import { varisNotu } from './varisNotu';

export function RotaEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(342);
  const yerler = useMemo(() => enIyiler(d.rota, d.kategori), [d.rota, d.kategori]);
  // İlk açılan yer en yüksek puanlı olan; sonra kullanıcının seçtiği.
  const [secim, setSecim] = useState<string | null>(d.yer.id);
  const y = yerler.find((x) => x.id === secim) ?? [...yerler].sort((a, b) => degeri(b) - degeri(a))[0];
  const g = googleBilgisi(y.id);
  const planda = d.planda.includes(y.id);
  const varis = molasizVaris(y, d.kalkis);
  const not = varisNotu(y, varis);
  const k = kategoriBul(d.kategori);
  const bilgiler = [
    g ? [puanYaz(g.puan), 'Google'] : [`${y.km}.`, 'km'],
    [`${y.sapmaDk} dk`, 'yoldan'],
    y.molaDk === null ? ['1', 'gece'] : [sureYaz(y.molaDk), 'mola'],
  ];
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} yerler={yerler} secili={y.id} etiket={saatYaz(varis)} planda={d.planda} ac={(x) => setSecim(x.id)} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />}
        orta={<RotaBasligi ad={`${d.rota.baslangic.ad} – ${d.rota.bitis.ad}`} alt={`${sayiYaz(d.rota.km)} km, ${sureYaz(d.rota.sureDk)}`} />}
        sag={<Yuvarlak ad={`Planım, ${d.plan.length} mola`} bas={() => d.git('plan')} zemin={renk.yazi} golgeli><Yazi boyut={20} agirlik="siyah" renk="#FFFFFF">{d.plan.length}</Yazi></Yuvarlak>} />
      <Levha olcul={setLevha}>
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 18, backgroundColor: renk.gri }}>
          {kategoriler.map((c) => {
            const acik = c.id === d.kategori;
            return (
              <Pressable key={c.id} onPress={() => d.setKategori(c.id)} accessibilityRole="tab" accessibilityState={{ selected: acik }}
                style={{ flex: 1, height: 46, borderRadius: 15, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: acik ? c.renk : 'transparent' }}>
                <Ikon d={c.ikon} renk={acik ? '#FFFFFF' : c.renk} boyut={21} kalinlik={2.2} />
                <Yazi boyut={16} agirlik="cokKalin" renk={acik ? '#FFFFFF' : c.renk}>{c.ad}</Yazi>
              </Pressable>
            );
          })}
        </View>
        <Pressable onPress={() => d.yerAc(y)} accessibilityRole="button" accessibilityLabel={`${y.ad}, ayrıntıları aç`}
          style={{ height: 92, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Yazi boyut={y.ad.length > 24 ? 20 : 24} agirlik="siyah" numberOfLines={2}>{y.ad}</Yazi>
            <Yazi renk={not.kapali ? renk.uyari : renk.soluk} numberOfLines={1} style={{ marginTop: 3 }}>{y.ilAd}, {not.kisa}</Yazi>
          </View>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: renk.gri, alignItems: 'center', justifyContent: 'center' }}>
            <Ikon d={ikonlar.sag} renk={renk.yazi} boyut={22} kalinlik={2.8} />
          </View>
        </Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
          {bilgiler.map(([a, b]) => <Yazi key={b} boyut={16}><Yazi boyut={18} agirlik="siyah">{a}</Yazi> {b}</Yazi>)}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {yerler.map((x, i) => {
            const acik = x.id === y.id;
            const ekli = d.planda.includes(x.id);
            return (
              <Pressable key={x.id} onPress={() => setSecim(x.id)} accessibilityRole="button" accessibilityState={{ selected: acik }} accessibilityLabel={`${i + 1}. seçenek, ${x.ad}, ${x.ilAd}${ekli ? ', planda' : ''}`}
                style={{ flex: 1, height: 46, borderRadius: 15, borderWidth: 2, borderColor: acik ? k.renk : ekli ? renk.yazi : renk.cizgi, backgroundColor: ekli ? renk.yazi : renk.kagit, alignItems: 'center', justifyContent: 'center' }}>
                {ekli ? <Ikon d={ikonlar.tik} renk="#FFFFFF" boyut={20} kalinlik={3.4} /> : <Yazi boyut={18} agirlik="siyah" renk={acik ? k.renk : renk.soluk}>{i + 1}</Yazi>}
              </Pressable>
            );
          })}
        </View>
        <Dugme yazi={planda ? 'Plandan çıkar' : 'Plana ekle'} ikon={planda ? ikonlar.carpi : ikonlar.arti} tur={planda ? 'sade' : 'ana'} bas={() => d.planDegistir(y.id)} />
      </Levha>
    </>
  );
}
