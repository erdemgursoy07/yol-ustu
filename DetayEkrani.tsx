import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Harita } from './Harita';
import { Ikon, ikonlar } from './Ikon';
import { Dugme, Levha, puanYaz, sayiYaz, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { appleYer, googleYer } from './haritaLinki';
import { molasizVaris, saatYazisi, sureYaz } from './plan';
import { renk } from './tema';
import { googleBilgisi, iller } from './veri';
import { varisNotu } from './varisNotu';

export function DetayEkrani() {
  const d = useDurum();
  const y = d.yer;
  const [levha, setLevha] = useState(530);
  const g = googleBilgisi(y.id);
  const planda = d.planda.includes(y.id);
  const varis = molasizVaris(y, d.kalkis);
  const not = varisNotu(y, varis, d.saatBul);
  const lezzet = iller.find((i) => i.id === y.il)!.lezzet;
  const yerler = useMemo(() => [y], [y]);
  const odak = useMemo(() => [{ enlem: y.enlem - 0.18, boylam: y.boylam - 0.25 }, { enlem: y.enlem + 0.18, boylam: y.boylam + 0.25 }], [y]);

  const neden = y.neden ?? (y.kategori === 'gezi' ? `${y.ozet[0].toLocaleUpperCase('tr')}${y.ozet.slice(1)}. ${y.sapmaDk <= 20 ? 'Yola çok yakın, kısa bir mola için ideal.' : 'Yoldan biraz sapar, vaktin varsa uğra.'}`
    : y.kategori === 'yemek' ? `${y.ilAd} ${lezzet} ile meşhur. Google'da ${sayiYaz(g?.yorum ?? 0)} kişi burayı değerlendirmiş.`
    : `Yolu bölmek için ${y.ilAd} iyi bir nokta. Google'da ${sayiYaz(g?.yorum ?? 0)} kişi burayı değerlendirmiş.`);
  const bilgiler = [
    [g ? puanYaz(g.puan) : `~${y.km}. km`, g ? 'Google puanı' : 'yolun neresinde'],
    [y.molaDk === null ? '24 saat' : saatYazisi(d.saatBul(y.id, Math.floor(varis / 1440))), y.molaDk === null ? 'giriş' : 'o gün'],
    [`~${y.sapmaDk} dk`, 'yoldan sapma'],
    [y.molaDk === null ? '1 gece' : sureYaz(y.molaDk), 'önerilen mola'],
  ];
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={20} alt={levha} yerler={yerler} secili={y.id} etiket={y.ozet === 'Merkez' || y.kategori === 'gezi' ? y.ilAd : y.ozet} odak={odak} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />} />
      <Levha olcul={setLevha}>
        <Yazi boyut={y.ad.length > 24 ? 26 : 31} agirlik="siyah" accessibilityRole="header" numberOfLines={2}>{y.ad}</Yazi>
        <Yazi boyut={17} style={{ marginTop: 8 }}>{neden}</Yazi>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14 }}>
          <Ikon d={ikonlar.saat} renk={not.kapali ? renk.uyari : renk.yesil} boyut={25} kalinlik={2.6} />
          <Yazi boyut={16} agirlik="cokKalin" renk={not.kapali ? renk.uyari : renk.yazi} style={{ flex: 1 }}>{not.uzun}</Yazi>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {bilgiler.map(([a, b]) => (
            <View key={b} style={{ width: (d.boyut.w - 48) / 2 - 0.1, backgroundColor: renk.gri, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 11 }}>
              <Yazi boyut={20} agirlik="siyah" numberOfLines={1}>{a}</Yazi>
              <Yazi boyut={14} renk={renk.soluk}>{b}</Yazi>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginVertical: 12 }}>
          <Dugme yazi="Google Haritalar" link={googleYer(y)} tur="sade" boy={50} stil={{ flex: 1 }} />
          <Dugme yazi="Apple Haritalar" link={appleYer(y)} tur="sade" boy={50} stil={{ flex: 1 }} />
        </View>
        <Dugme yazi={planda ? 'Plandan çıkar' : 'Plana ekle'} ikon={planda ? ikonlar.carpi : ikonlar.arti} tur={planda ? 'koyu' : 'ana'} bas={() => d.planDegistir(y.id)} />
      </Levha>
    </>
  );
}
