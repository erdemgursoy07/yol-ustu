import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Harita } from './Harita';
import { Ikon, ikonlar } from './Ikon';
import { Dugme, Levha, RotaBasligi, sayiYaz, UstSerit, Yuvarlak } from './ortak';
import { YerKartlari } from './YerKartlari';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { gunYaz } from './gun';
import { molasizVaris, saatYaz, sureYaz } from './plan';
import { kategoriBul, kategoriler, renk } from './tema';
import { degeri, enIyiler } from './veri';
import { varisNotu } from './varisNotu';

export function RotaEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(342);
  const [kapaliAc, setKapaliAc] = useState(false);

  // Vardığında açık olan en iyi 5 yer; kapalı oldukları için elenenler ayrı bölümde.
  const { acik, kapali } = useMemo(() => {
    const kapaliMi = (y: (typeof d.rota.yerler)[number]) => varisNotu(y, molasizVaris(y, d.kalkis), d.saatBul).kapali;
    // Dönüşte, gidişte durulan yerler tekrar önerilmez.
    const baska = d.rota.yerler.some((y) => y.kategori === d.kategori && !d.gidisYerleri.includes(y.id));
    const yeni = (y: (typeof d.rota.yerler)[number]) => !baska || !d.gidisYerleri.includes(y.id);
    return {
      acik: enIyiler(d.rota, d.kategori, (y) => yeni(y) && !kapaliMi(y)),
      kapali: enIyiler(d.rota, d.kategori, (y) => yeni(y) && kapaliMi(y)),
    };
  }, [d.rota, d.kategori, d.kalkis, d.saatBul, d.gidisYerleri]);
  const kapaliGorunur = kapali.length > 0 && (kapaliAc || !acik.length);
  const yerler = kapaliGorunur ? kapali : acik;

  // İlk açılan yer en yüksek puanlı olan; sonra kullanıcının seçtiği.
  const [secim, setSecim] = useState<string | null>(d.yer.id);
  const y = yerler.find((x) => x.id === secim) ?? [...yerler].sort((a, b) => degeri(b) - degeri(a))[0];
  const planda = d.planda.includes(y.id);
  const k = kategoriBul(d.kategori);
  const sayi = d.plan.length;

  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} yerler={yerler} secili={y.id} etiket={saatYaz(molasizVaris(y, d.kalkis))} planda={d.planda} ac={(x) => setSecim(x.id)} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />}
        orta={<RotaBasligi ad={`${d.rota.baslangic.ad} – ${d.rota.bitis.ad}`} alt={`${d.yon === 'donus' ? 'Dönüş, ' : ''}${gunYaz(d.tarih)}, ${d.yon === 'donus' ? '' : `${sayiYaz(d.rota.km)} km, `}${sureYaz(d.rota.sureDk)}`} />}
        sag={<View>
          <Yuvarlak ikon={ikonlar.plan} ad={`Planım, ${sayi} mola`} bas={() => d.git('plan')} golgeli />
          {sayi > 0 && (
            <View pointerEvents="none" style={{ position: 'absolute', right: -4, top: -4, minWidth: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: renk.turuncu, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
              <Yazi boyut={14} agirlik="siyah" maxFontSizeMultiplier={1}>{sayi}</Yazi>
            </View>
          )}
        </View>} />
      <Levha olcul={setLevha}>
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 18, backgroundColor: renk.gri }}>
          {kategoriler.map((c) => {
            const on = c.id === d.kategori;
            return (
              <Pressable key={c.id} onPress={() => { setKapaliAc(false); d.setKategori(c.id); }} accessibilityRole="tab" aria-selected={on}
                style={{ flex: 1, height: 46, borderRadius: 15, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.renk : 'transparent' }}>
                <Ikon d={c.ikon} renk={on ? '#FFFFFF' : c.renk} boyut={21} kalinlik={2.2} />
                <Yazi boyut={16} agirlik="cokKalin" renk={on ? '#FFFFFF' : c.renk}>{c.ad}</Yazi>
              </Pressable>
            );
          })}
        </View>
        {kapali.length > 0 && (
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 20, marginTop: 6, paddingHorizontal: 4 }}>
            {[{ ad: `Açık yerler (${acik.length})`, on: !kapaliGorunur, deger: false }, { ad: `Kapalı yerler (${kapali.length})`, on: kapaliGorunur, deger: true }].map((s) => (
              <Pressable key={s.ad} disabled={!s.deger && !acik.length} onPress={() => setKapaliAc(s.deger)} accessibilityRole="tab" aria-selected={s.on}
                style={{ height: 44, justifyContent: 'center', borderBottomWidth: 3, borderColor: s.on ? (s.deger ? renk.uyari : k.renk) : 'transparent' }}>
                <Yazi boyut={16} agirlik={s.on ? 'cokKalin' : 'orta'} renk={s.on ? (s.deger ? renk.uyari : renk.yazi) : renk.soluk}>{s.ad}</Yazi>
              </Pressable>
            ))}
          </View>
        )}
        <YerKartlari key={`${d.kategori}${kapaliGorunur}`} yerler={yerler} secili={y.id} sec={setSecim} ac={d.yerAc} genislik={d.boyut.w} kalkis={d.kalkis} saatBul={d.saatBul} cerceve={k.renk} />
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {yerler.map((x, i) => {
            const on = x.id === y.id;
            const ekli = d.planda.includes(x.id);
            return (
              <Pressable key={x.id} onPress={() => setSecim(x.id)} accessibilityRole="button" aria-selected={on} accessibilityLabel={`${i + 1}. seçenek, ${x.ad}, ${x.ilAd}${ekli ? ', planda' : ''}`}
                style={{ flex: 1, height: 44, borderRadius: 15, borderWidth: on ? 3 : 2, borderColor: on ? k.renk : ekli ? renk.yazi : renk.cizgi, backgroundColor: ekli ? renk.yazi : renk.kagit, alignItems: 'center', justifyContent: 'center' }}>
                {ekli ? <Ikon d={ikonlar.tik} renk="#FFFFFF" boyut={20} kalinlik={3.4} /> : <Yazi boyut={18} agirlik="siyah" renk={on ? k.renk : renk.soluk}>{i + 1}</Yazi>}
              </Pressable>
            );
          })}
        </View>
        {/* Mola seçildikten sonra sıradaki adım turuncu düğme olur. */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {planda
            ? <Dugme yazi="Çıkar" ikon={ikonlar.carpi} tur="sade" bas={() => d.planDegistir(y.id)} stil={{ paddingHorizontal: 18 }} />
            : <Dugme yazi={sayi ? 'Ekle' : 'Plana ekle'} ikon={ikonlar.arti} bas={() => d.planDegistir(y.id)} stil={{ flex: 1 }} />}
          {sayi > 0 && <Dugme yazi={`Planımı gör (${sayi})`} tur={planda ? 'ana' : 'koyu'} bas={() => d.git('plan')} stil={{ flex: planda ? 1 : 1.5 }} />}
        </View>
      </Levha>
    </>
  );
}
