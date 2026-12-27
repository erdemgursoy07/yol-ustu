// Yol havası: her ilin, oradan geçilecek saatteki tahmini.
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Harita } from './Harita';
import { havaIkon, Ikon, ikonlar } from './Ikon';
import { baglanti, Dugme, Levha, RotaBasligi, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { gunEkle, gunYaz } from './gun';
import { gosterilecek } from './hava';
import { kapalilariAyir, planYap, saatYaz } from './plan';
import { renk } from './tema';
import { useHava } from './useHava';

export function HavaEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(480);
  const p = useMemo(() => planYap(d.rota, kapalilariAyir(d.rota, d.plan, d.kalkis, d.saatBul).acik, d.kalkis), [d.rota, d.plan, d.kalkis, d.saatBul]);
  const { durum, tekrar } = useHava(d.rota, d.tarih, d.kalkis, p);
  const noktalar = durum.hal === 'tamam' ? durum.noktalar : [];
  const riskli = noktalar.filter((n) => (n.hava?.risk ?? 0) >= 2);
  const enKotu = [...riskli].sort((a, b) => b.hava!.risk - a.hava!.risk)[0]?.hava;
  const ayni = riskli.filter((n) => n.hava!.tur === enKotu?.tur).map((n) => n.il.ad);
  const bos = durum.hal === 'tamam' && noktalar.every((n) => !n.hava);

  const ozet = durum.hal === 'bekliyor' ? 'Tahmin alınıyor…'
    : durum.hal === 'uzak' ? 'Tahmin, yola 15 gün kala görünmeye başlar.'
    : durum.hal === 'hata' || bos ? 'Hava bilgisine şu an ulaşamadık.'
    : enKotu ? `${ayni.slice(0, 2).join(', ')}${ayni.length > 2 ? ` ve ${ayni.length - 2} il daha` : ''}: ${enKotu.ad}. ${enKotu.tur === 'kar' ? 'Kış lastiğini ve zincirini kontrol et.' : 'Yavaş git, takip mesafeni artır.'}`
    : 'Yol boyunca zorlayacak bir hava görünmüyor.';
  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />}
        orta={<RotaBasligi ad={`${d.rota.baslangic.ad} – ${d.rota.bitis.ad}`} alt={`${gunYaz(d.tarih)}, ${saatYaz(d.kalkis)} çıkış`} />} />
      <Levha olcul={setLevha}>
        <Yazi boyut={26} agirlik="siyah" accessibilityRole="header">Yol havası</Yazi>
        <View accessibilityLiveRegion="polite" style={{ marginTop: 6, marginBottom: 8, ...(enKotu ? { borderRadius: 14, backgroundColor: renk.turuncuAcik, paddingHorizontal: 14, paddingVertical: 9 } : {}) }}>
          <Yazi boyut={16} agirlik={enKotu ? 'kalin' : 'normal'}>{ozet}</Yazi>
        </View>
        {!bos && gosterilecek(noktalar).map(({ il, dakika, hava }, i) => (
          <View key={il.id} style={{ height: 52, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: i ? 1 : 0, borderColor: renk.cizgi }}>
            <Yazi boyut={17} agirlik="siyah" style={{ width: 54 }}>{saatYaz(dakika)}</Yazi>
            <Ikon d={hava ? havaIkon[hava.tur] : ikonlar.eksi} renk={(hava?.risk ?? 0) >= 2 ? renk.uyari : renk.yazi} boyut={26} kalinlik={2} />
            <View style={{ flex: 1 }}>
              <Yazi boyut={16} agirlik="cokKalin" numberOfLines={1}>{il.ad}</Yazi>
              <Yazi boyut={14} renk={(hava?.risk ?? 0) >= 2 ? renk.uyari : renk.soluk} numberOfLines={1}>
                {dakika >= 1440 ? `${gunYaz(gunEkle(d.tarih, Math.floor(dakika / 1440)))}, ` : ''}{hava?.ad ?? 'tahmin yok'}
              </Yazi>
            </View>
            {hava && <Yazi boyut={21} agirlik="siyah">{hava.derece}°</Yazi>}
          </View>
        ))}
        {(durum.hal === 'hata' || bos) && <Dugme yazi="Tekrar dene" tur="sade" bas={tekrar} stil={{ marginBottom: 8 }} />}
        {durum.hal === 'tamam' && !bos && (
          <Yazi boyut={14} renk={renk.soluk} accessibilityRole="link" {...baglanti('https://open-meteo.com/')} style={{ marginVertical: 6 }}>Tahmin: Open-Meteo.com. Yola çıkmadan tekrar bak.</Yazi>
        )}
        <Dugme yazi="Plana dön" bas={d.geri} />
      </Levha>
    </>
  );
}
