// "Acıktım": yolda, önündeki en yakın iyi yemek yerini bulur.
import * as Location from 'expo-location';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Harita } from './Harita';
import { ikonlar } from './Ikon';
import { Dugme, Hap, Levha, puanYaz, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { bugun } from './gun';
import { googleYer } from './haritaLinki';
import { acikMi, sureYaz } from './plan';
import { yoldakiYer } from './rota';
import { renk } from './tema';
import { degeri, googleBilgisi, saatBulucu } from './veri';

type Konum = { enlem: number; boylam: number };

const suSaat = () => { const t = new Date(); return t.getHours() * 60 + t.getMinutes(); };

export function AcimEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(330);
  const [konum, setKonum] = useState<Konum | null>(null);
  const [durum, setDurum] = useState<'sor' | 'ariyor' | 'yok' | 'uzak'>('sor');

  const konumBul = async () => {
    setDurum('ariyor');
    try {
      const izin = await Location.requestForegroundPermissionsAsync();
      if (!izin.granted) { setDurum('yok'); return; }
      const k = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise<never>((_, red) => { setTimeout(() => red(new Error('süre doldu')), 12000); }),
      ]);
      const yeni = { enlem: k.coords.latitude, boylam: k.coords.longitude };
      if (yoldakiYer(d.rota, yeni).uzak > 60) { setDurum('uzak'); return; }
      setKonum(yeni);
    } catch { setDurum('yok'); }
  };

  const bulunan = useMemo(() => {
    if (!konum) return [];
    // Acıktım hep şu an içindir, seçilen gün için değil.
    const saatBul = saatBulucu(bugun());
    const ben = yoldakiYer(d.rota, konum).dk;
    return d.rota.yerler
      .filter((y) => y.kategori === 'yemek' && y.dk >= ben - 5 && y.sapmaDk <= 40)
      .map((y) => ({ y, dk: Math.max(5, Math.round(y.dk - ben + y.sapmaDk / 2)) }))
      .filter(({ y, dk }) => !['kapali', 'gec', 'erken'].includes(acikMi(suSaat() + dk, saatBul(y.id, Math.floor((suSaat() + dk) / 1440)))))
      // Yakın olan öne geçer; yarım saat uzaklık yaklaşık 0,4 puana denktir.
      .sort((a, b) => degeri(b.y) - b.dk / 75 - (degeri(a.y) - a.dk / 75))
      .slice(0, 3);
  }, [konum, d.rota]);

  const [ilk, ...diger] = bulunan;
  const yerler = useMemo(() => (ilk ? [ilk.y] : []), [ilk]);
  const odak = useMemo(() => (konum && ilk ? [konum, ilk.y] : undefined), [konum, ilk]);

  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} yerler={yerler} secili={ilk?.y.id} etiket={ilk?.y.ilAd} ben={konum} odak={odak} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={konum ? () => { setKonum(null); setDurum('sor'); } : d.geri} golgeli />}
        sag={ilk && <Hap koyu><Yazi boyut={17} agirlik="cokKalin" renk="#FFFFFF">{sureYaz(ilk.dk)} ileride</Yazi></Hap>} />
      <Levha olcul={setLevha}>
        {konum && ilk ? (
          <>
            <Yazi boyut={ilk.y.ad.length > 22 ? 24 : 29} agirlik="siyah" accessibilityRole="header" numberOfLines={2}>{ilk.y.ad}</Yazi>
            <Yazi boyut={17} renk={renk.soluk} style={{ marginTop: 4, marginBottom: 14 }}>{ilk.y.ilAd}, Google {puanYaz(googleBilgisi(ilk.y.id)?.puan ?? 0)}, şu an açık</Yazi>
            <Dugme yazi="Buraya götür" ikon={ikonlar.ok} link={googleYer(ilk.y)} />
            <View style={{ marginTop: 12 }}>
              {diger.map(({ y, dk }) => (
                <Pressable key={y.id} onPress={() => d.yerAc(y)} accessibilityRole="button" style={{ height: 58, borderTopWidth: 1, borderColor: renk.cizgi, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Yazi boyut={17} agirlik="cokKalin" numberOfLines={1}>{y.ad}</Yazi>
                    <Yazi boyut={14} renk={renk.soluk}>{y.ilAd}, Google {puanYaz(googleBilgisi(y.id)?.puan ?? 0)}</Yazi>
                  </View>
                  <Yazi boyut={17} agirlik="siyah">{sureYaz(dk)}</Yazi>
                </Pressable>
              ))}
            </View>
          </>
        ) : konum ? (
          <>
            <Yazi boyut={26} agirlik="siyah" accessibilityRole="header">Önünde açık yer bulamadık</Yazi>
            <Yazi boyut={16} style={{ marginTop: 6, marginBottom: 14 }}>Bu saatte yolun kalanındaki yemek yerleri kapalı görünüyor. Dinlenme tesislerine haritadan bakabilirsin.</Yazi>
            <Dugme yazi="Dinlenme tesisi ara" link="https://www.google.com/maps/search/?api=1&query=dinlenme%20tesisi" />
          </>
        ) : (
          <>
            <Yazi boyut={28} agirlik="siyah" accessibilityRole="header">Yolun neresindesin?</Yazi>
            <Yazi boyut={16} renk={durum === 'yok' || durum === 'uzak' ? renk.uyari : renk.soluk} style={{ marginTop: 4, marginBottom: 14 }}>
              {durum === 'yok' ? 'Konumuna ulaşamadık. Bulunduğun ile dokun.'
                : durum === 'uzak' ? `${d.rota.baslangic.ad} – ${d.rota.bitis.ad} yolundan uzaktasın. Bir ile dokun.`
                : 'Önündeki en yakın iyi yemek yerini bulalım.'}
            </Yazi>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {d.rota.iller.slice(0, -1).slice(0, 11).map(({ il }) => (
                <Pressable key={il.id} onPress={() => setKonum({ enlem: il.enlem, boylam: il.boylam })} accessibilityRole="button"
                  style={{ height: 46, borderRadius: 23, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: renk.gri }}>
                  <Yazi boyut={16} agirlik="cokKalin">{il.ad}</Yazi>
                </Pressable>
              ))}
            </View>
            <Dugme yazi={durum === 'ariyor' ? 'Aranıyor…' : 'Konumumu kullan'} ikon={ikonlar.ok} bas={durum === 'ariyor' ? undefined : konumBul} />
          </>
        )}
      </Levha>
    </>
  );
}
