// "Buradan ne alınır?": yolun geçtiği illerin meşhur ürünleri.
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Harita } from './Harita';
import { ikonlar } from './Ikon';
import { Dugme, Levha, RotaBasligi, Sayfalar, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { gecisDakikasi } from './hava';
import { kapalilariAyir, planYap, saatYaz } from './plan';
import { renk } from './tema';
import { yoresel } from './veri';

export function AlEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(480);
  const [sayfa, setSayfa] = useState(0);
  const p = useMemo(() => planYap(d.rota, kapalilariAyir(d.rota, d.plan, d.kalkis, d.saatBul).acik, d.kalkis), [d.rota, d.plan, d.kalkis, d.saatBul]);
  // Kendi şehrinin ürünü hediye olmaz: gidişte çıkılan, dönüşte varılan il gösterilmez.
  const liste = d.yon === 'gidis' ? d.rota.iller.slice(1) : d.rota.iller.slice(0, -1);
  const adet = d.boyut.h < 720 ? 4 : 6;
  const sayfalar = Math.ceil(liste.length / adet);
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />}
        orta={<RotaBasligi ad={`${d.rota.baslangic.ad} – ${d.rota.bitis.ad}`} alt="Yol üstündeki iller" />} />
      <Levha olcul={setLevha}>
        <Yazi boyut={26} agirlik="siyah" accessibilityRole="header" style={{ marginBottom: 6 }}>Buradan ne alınır?</Yazi>
        <View style={{ marginBottom: 12 }}>
          {liste.slice(sayfa * adet, (sayfa + 1) * adet).map(({ il, dk }, i) => (
            <View key={il.id} style={{ height: 68, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: i ? 1 : 0, borderColor: renk.cizgi }}>
              <View style={{ flex: 1 }}>
                <Yazi boyut={17} agirlik="cokKalin" numberOfLines={1}>{il.ad} <Yazi boyut={14} renk={renk.soluk}>{saatYaz(gecisDakikasi(dk, d.kalkis, p.duraklar))}</Yazi></Yazi>
                <Yazi boyut={yoresel[il.id].join(', ').length > 38 ? 14 : 16} numberOfLines={2} style={{ lineHeight: 18 }}>{yoresel[il.id].join(', ')}</Yazi>
              </View>
              <Yuvarlak ikon={ikonlar.ok} ad={`${il.ad}: satan yerleri haritada göster`} boyut={44} zemin={renk.gri}
                link={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${il.ad} yöresel ürünler`)}`} />
            </View>
          ))}
        </View>
        <Sayfalar sayfa={sayfa} toplam={sayfalar} degistir={setSayfa} ad="iller" />
        <Dugme yazi="Plana dön" bas={d.geri} />
      </Levha>
    </>
  );
}
