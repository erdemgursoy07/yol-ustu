import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, Share, View } from 'react-native';
import { Harita } from './Harita';
import { havaIkon, Ikon, ikonlar } from './Ikon';
import { Dugme, KucukDugme, Levha, puanYaz, RotaBasligi, Sayfalar, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { googleRota } from './haritaLinki';
import { bugun, gunEkle, gunYaz } from './gun';
import { enIyiYol, kapalilariAyir, planYap, saatYaz, sureYaz, yerineOner } from './plan';
import { kategoriBul, renk } from './tema';
import { degeri, googleBilgisi } from './veri';
import { useHava } from './useHava';

const KISA = { kar: 'Kar var', yagmur: 'Yağmur', sis: 'Sis var', firtina: 'Fırtına', bulut: 'Rüzgâr', acik: 'Hava' };

export function PlanEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(480);
  const [sayfa, setSayfa] = useState(0);
  const [sonuc, setSonuc] = useState<string | null>(null);

  // Kapalı yerler yola katılmaz; her biri için yakınında açık bir yer önerilir.
  const { acik, kapali, oneri } = useMemo(() => {
    const a = kapalilariAyir(d.rota, d.plan, d.kalkis, d.saatBul);
    return { ...a, oneri: a.kapali.length ? yerineOner(d.rota, a.kapali[0], a.acik, [...d.planda, ...d.gidisYerleri], d.kalkis, d.saatBul, degeri) : null };
  }, [d.rota, d.plan, d.planda, d.kalkis, d.saatBul, d.gidisYerleri]);
  const p = useMemo(() => planYap(d.rota, acik, d.kalkis), [d.rota, acik, d.kalkis]);
  const { durum: hava } = useHava(d.rota, d.tarih, d.kalkis, p);
  const kotu = hava.hal === 'tamam' ? hava.noktalar.flatMap((n) => (n.hava && n.hava.risk >= 2 ? [n.hava] : [])).sort((a, b) => b.risk - a.risk)[0] : undefined;
  const varisGunu = gunEkle(d.tarih, p.gunFarki);
  const gun = varisGunu === bugun() ? '' : `${gunYaz(varisGunu)} `;

  // Ekrana kaç mola sığıyorsa o kadarı görünür, kalanlar yandaki sayfada.
  const sigan = Math.max(2, Math.min(5, Math.floor((d.boyut.h - 532 - (kapali.length ? 118 : 0) - (sonuc ? 50 : 0)) / 60)));
  const sayfalar = Math.max(1, Math.ceil(p.duraklar.length / sigan));
  const s = Math.min(sayfa, sayfalar - 1);
  const gorunen = p.duraklar.slice(s * sigan, (s + 1) * sigan);

  const metin = [`${d.rota.baslangic.ad} – ${d.rota.bitis.ad} yolculuk planım`, `${gunYaz(d.tarih, '')} ${saatYaz(d.kalkis)} çıkış`,
    ...p.duraklar.map((x) => `${saatYaz(x.varis)} ${x.yer.ad}, ${x.yer.ilAd}`), `${saatYaz(p.varis)} varış`, 'Yol Üstü ile hazırlandı'].join('\n');

  // Sonuç yazısı okununca kendiliğinden kapanır.
  useEffect(() => {
    if (!sonuc) return;
    const t = setTimeout(() => setSonuc(null), 9000);
    return () => clearTimeout(t);
  }, [sonuc]);
  const enIyi = () => {
    const e = enIyiYol(d.rota, d.plan, d.kalkis, d.saatBul);
    if (e.kalkis !== d.kalkis) d.setKalkis(e.kalkis);
    const yeni = planYap(d.rota, e.sira, e.kalkis);
    const ek = `Molalar yola ${sureYaz(Math.max(0, Math.round(yeni.ekYolDk / 5) * 5))} ekliyor.`;
    setSonuc(e.kapali === 0
      ? `${e.kalkis !== d.kalkis ? `Kalkışı ${saatYaz(e.kalkis)} yaptık, böylece kapalı yer kalmadı.` : 'Sıra ve kalkış saati zaten en iyisi.'} ${ek}`
      : `Her saatte en az ${e.kapali} yer kapalı. Aşağıdaki öneriye bak.`);
  };
  const temizle = () => { setSonuc(null); setSayfa(0); };
  const degistir = (id: string) => { setSonuc(null); d.planDegistir(id); };

  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} yerler={acik} ac={d.yerAc} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />}
        orta={<RotaBasligi ad={`${d.rota.baslangic.ad} – ${d.rota.bitis.ad}`} bas={() => d.git('gun')} alt={`${d.yon === 'donus' ? 'Dönüş, ' : ''}${gunYaz(d.tarih)}, ${sureYaz(p.toplamDk)}`} />}
        sag={Platform.OS === 'web'
          ? <Yuvarlak ikon={ikonlar.paylas} ad="Planı WhatsApp'tan paylaş" link={`https://wa.me/?text=${encodeURIComponent(metin)}`} golgeli />
          : <Yuvarlak ikon={ikonlar.paylas} ad="Planı paylaş" bas={() => { Share.share({ message: metin }).catch(() => {}); }} golgeli />} />
      <Levha olcul={setLevha}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Yazi boyut={23} agirlik="siyah" accessibilityRole="header" numberOfLines={1}>{gun}{saatYaz(p.varis)}</Yazi>
            <Yazi renk={renk.soluk}>varış, {p.duraklar.length} mola</Yazi>
          </View>
          {d.plan.length > 0 && (
            <Pressable onPress={enIyi} accessibilityRole="button" style={({ pressed }) => ({ height: 48, borderRadius: 24, paddingHorizontal: 16, flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: renk.turuncuAcik, opacity: pressed ? 0.7 : 1 })}>
              <Ikon d={ikonlar.sihir} renk={renk.yazi} boyut={21} kalinlik={2.2} />
              <Yazi boyut={16} agirlik="cokKalin">En iyi yol</Yazi>
            </Pressable>
          )}
        </View>
        {sonuc && <View accessibilityLiveRegion="polite" style={{ marginTop: 10, borderRadius: 14, backgroundColor: renk.gri, paddingHorizontal: 14, paddingVertical: 9 }}><Yazi>{sonuc}</Yazi></View>}

        <View style={{ marginTop: 8, marginBottom: 10 }}>
          <View style={{ position: 'absolute', left: 84, top: 20, bottom: 20, width: 12, backgroundColor: renk.yazi, overflow: 'hidden' }}>
            {Array.from({ length: 40 }, (_, i) => <View key={i} style={{ position: 'absolute', left: 5, top: i * 15, width: 2, height: 8, backgroundColor: '#FFFFFF' }} />)}
          </View>
          {s === 0 && <Uc saat={saatYaz(d.kalkis)} ad={d.rota.baslangic.ad} />}
          {gorunen.map(({ yer, varis }) => {
            const k = kategoriBul(yer.kategori);
            return (
              <View key={yer.id} style={{ height: 60, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Yazi boyut={18} agirlik="siyah" style={{ width: 58, textAlign: 'right' }}>{saatYaz(varis)}</Yazi>
                <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: k.renk, alignItems: 'center', justifyContent: 'center' }}>
                  <Ikon d={k.ikon} renk="#FFFFFF" boyut={21} kalinlik={2.1} />
                </View>
                <Pressable onPress={() => d.yerAc(yer)} accessibilityRole="button" style={{ flex: 1, height: 56, justifyContent: 'center' }}>
                  <Yazi boyut={yer.ad.length > 21 ? 14 : 16} agirlik="cokKalin" numberOfLines={2}>{yer.ad}</Yazi>
                  <Yazi boyut={14} renk={renk.soluk} numberOfLines={1}>{yer.ilAd}, {yer.molaDk === null ? '1 gece' : `${sureYaz(yer.molaDk)} mola`}</Yazi>
                </Pressable>
                <Yuvarlak ikon={ikonlar.carpi} ad={`${yer.ad}, plandan çıkar`} bas={() => degistir(yer.id)} boyut={42} zemin="transparent" />
              </View>
            );
          })}
          {!p.duraklar.length && (
            <View style={{ paddingLeft: 122, paddingVertical: 12, gap: 10 }}>
              <Yazi boyut={16}>{kapali.length ? 'Seçtiğin yerler vardığında kapalı.' : 'Henüz mola seçmedin. Beğendiğin yerleri ekle, yolu biz dizelim.'}</Yazi>
            </View>
          )}
          {s === sayfalar - 1 && <Uc saat={saatYaz(p.varis)} ad={d.rota.bitis.ad} son />}
        </View>

        {kapali.length > 0 && (
          <View style={{ borderRadius: 18, borderWidth: 2, borderColor: renk.turuncuAcik, backgroundColor: '#FFF8F4', paddingLeft: 14, paddingRight: 8, paddingVertical: 8, marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Yazi agirlik="kalin" renk={renk.uyari} numberOfLines={1} style={{ flex: 1 }}>{kapali[0].ad} kapalı{kapali.length > 1 ? `, ${kapali.length - 1} yer daha` : ''}</Yazi>
              <Yuvarlak ikon={ikonlar.carpi} ad={`${kapali[0].ad}, plandan çıkar`} bas={() => degistir(kapali[0].id)} boyut={36} zemin="transparent" />
            </View>
            {oneri ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable onPress={() => d.yerAc(oneri.yer)} accessibilityRole="button" style={{ flex: 1, minHeight: 46, justifyContent: 'center' }}>
                  <Yazi boyut={16} agirlik="cokKalin" numberOfLines={1}>{oneri.yer.ad}</Yazi>
                  <Yazi boyut={14} renk={renk.soluk} numberOfLines={1}>{oneri.yer.ilAd}, {saatYaz(oneri.varis)}{googleBilgisi(oneri.yer.id) ? `, Google ${puanYaz(googleBilgisi(oneri.yer.id)!.puan)}` : ''}</Yazi>
                </Pressable>
                <Dugme yazi="Yerine koy" tur="koyu" boy={44} bas={() => { setSonuc(null); d.yerineKoy(kapali[0].id, oneri.yer.id); }} stil={{ borderRadius: 15, paddingHorizontal: 14 }} />
              </View>
            ) : <Yazi style={{ paddingBottom: 6 }}>Yakınında o saatte açık bir yer bulamadık.</Yazi>}
          </View>
        )}
        <Sayfalar sayfa={s} toplam={sayfalar} degistir={setSayfa} ad="molalar" />
        {!(sonuc && d.boyut.h < 720) && <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <KucukDugme yazi={kotu ? KISA[kotu.tur] : 'Hava'} ad={kotu ? `Yol havası, dikkat: ${kotu.ad}` : 'Yol havası'} ikon={havaIkon[kotu?.tur ?? 'bulut']} uyari={!!kotu} bas={() => d.git('hava')} />
          <KucukDugme yazi="Ne alınır?" ad="Buradan ne alınır?" ikon={ikonlar.hediye} bas={() => d.git('al')} />
          {d.yon === 'donus'
            ? <KucukDugme yazi="Gidiş" ad="Gidiş planını göster" ikon={ikonlar.donus} bas={() => { temizle(); d.gidiseGec(); }} />
            : <KucukDugme yazi="Dönüş" ad={d.donusVar ? 'Dönüş planını göster' : 'Dönüşü planla'} ikon={ikonlar.donus} bas={() => { temizle(); d.donuseGec(varisGunu); }} />}
        </View>}
        {p.duraklar.length ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Dugme yazi="Acıktım" tur="sade" bas={() => d.git('acim')} stil={{ paddingHorizontal: 20 }} />
            <Dugme yazi="Yola çık" ikon={ikonlar.ok} link={googleRota(d.rota.baslangic.ad, d.rota.bitis.ad, acik)} stil={{ flex: 1 }} />
          </View>
        ) : <Dugme yazi="Mola seç" bas={() => d.git('rota')} />}
      </Levha>
    </>
  );
}

const Uc = ({ saat, ad, son }: { saat: string; ad: string; son?: boolean }) => (
  <View style={{ height: 40, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
    <Yazi boyut={18} agirlik="siyah" style={{ width: 58, textAlign: 'right' }}>{saat}</Yazi>
    <View style={{ width: 40, alignItems: 'center' }}><View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 5, borderColor: renk.yazi, backgroundColor: son ? renk.turuncu : '#FFFFFF' }} /></View>
    <Yazi boyut={18} agirlik="siyah">{ad}</Yazi>
  </View>
);
