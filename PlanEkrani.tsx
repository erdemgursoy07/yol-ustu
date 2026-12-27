import { useState } from 'react';
import { Platform, Pressable, Share, View } from 'react-native';
import { Harita } from './Harita';
import { Ikon, ikonlar } from './Ikon';
import { Dugme, Levha, RotaBasligi, sayiYaz, UstSerit, Yuvarlak } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { googleRota } from './haritaLinki';
import { enIyiYol, kapaliDuraklar, planYap, saatYaz, sureYaz } from './plan';
import { kategoriBul, renk } from './tema';
import { saatBul } from './veri';

export function PlanEkrani() {
  const d = useDurum();
  const [levha, setLevha] = useState(480);
  const [sayfa, setSayfa] = useState(0);
  const [sonuc, setSonuc] = useState<string | null>(null);

  const p = planYap(d.rota, d.plan, d.kalkis);
  const kapali = new Set(kapaliDuraklar(p.duraklar, saatBul).map((x) => x.yer.id));
  const gun = p.gunFarki === 0 ? '' : p.gunFarki === 1 ? 'yarın ' : `${p.gunFarki} gün sonra `;

  // Ekrana kaç mola sığıyorsa o kadarı görünür, kalanlar yandaki sayfada.
  const sigan = Math.max(2, Math.min(5, Math.floor((d.boyut.h - 478) / 60)));
  const sayfalar = Math.max(1, Math.ceil(p.duraklar.length / sigan));
  const s = Math.min(sayfa, sayfalar - 1);
  const gorunen = p.duraklar.slice(s * sigan, (s + 1) * sigan);

  const metin = [`${d.rota.baslangic.ad} – ${d.rota.bitis.ad} yolculuk planım`, `${saatYaz(d.kalkis)} çıkış`,
    ...p.duraklar.map((x) => `${saatYaz(x.varis)} ${x.yer.ad}, ${x.yer.ilAd}`), `${saatYaz(p.varis)} varış`, 'Yol Üstü ile hazırlandı'].join('\n');

  const enIyi = () => {
    const e = enIyiYol(d.rota, d.plan, d.kalkis, saatBul);
    if (e.kalkis !== d.kalkis) d.setKalkis(e.kalkis);
    const yeni = planYap(d.rota, e.sira, e.kalkis);
    const ek = `Molalar yola ${sureYaz(Math.max(0, Math.round(yeni.ekYolDk / 5) * 5))} ekliyor.`;
    setSonuc(e.kapali === 0
      ? `${e.kalkis !== d.kalkis ? `Kalkışı ${saatYaz(e.kalkis)} yaptık, böylece kapalı yer kalmadı.` : 'Sıra ve kalkış saati zaten en iyisi.'} ${ek}`
      : `En kısa sıra bu ama ${e.kapali} yer vardığında kapalı. Onu değiştirmeni öneririz. ${ek}`);
  };
  const degistir = (id: string) => { setSonuc(null); d.planDegistir(id); };

  return (
    <>
      <Harita rota={d.rota} boyut={d.boyut} ust={70} alt={levha} yerler={d.plan} ac={d.yerAc} />
      <UstSerit sol={<Yuvarlak ikon={ikonlar.geri} ad="Geri" bas={d.geri} golgeli />}
        orta={<RotaBasligi ad={`${d.rota.baslangic.ad} – ${d.rota.bitis.ad}`} alt={`${sayiYaz(d.rota.km)} km, ${sureYaz(p.toplamDk)}`} />}
        sag={Platform.OS === 'web'
          ? <Yuvarlak ikon={ikonlar.paylas} ad="Planı WhatsApp'tan paylaş" link={`https://wa.me/?text=${encodeURIComponent(metin)}`} golgeli />
          : <Yuvarlak ikon={ikonlar.paylas} ad="Planı paylaş" bas={() => { Share.share({ message: metin }).catch(() => {}); }} golgeli />} />
      <Levha olcul={setLevha}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Yazi boyut={23} agirlik="siyah" accessibilityRole="header" numberOfLines={1}>{gun}{saatYaz(p.varis)}</Yazi>
            <Yazi renk={kapali.size ? renk.uyari : renk.soluk}>{kapali.size ? `varış, ${kapali.size} yer kapalı` : `varış, ${p.duraklar.length} mola`}</Yazi>
          </View>
          {p.duraklar.length > 0 && (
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
                <Yazi boyut={18} agirlik="siyah" renk={kapali.has(yer.id) ? renk.uyari : renk.yazi} style={{ width: 58, textAlign: 'right' }}>{saatYaz(varis)}</Yazi>
                <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: k.renk, alignItems: 'center', justifyContent: 'center' }}>
                  <Ikon d={k.ikon} renk="#FFFFFF" boyut={21} kalinlik={2.1} />
                </View>
                <Pressable onPress={() => d.yerAc(yer)} accessibilityRole="button" style={{ flex: 1, height: 56, justifyContent: 'center' }}>
                  <Yazi boyut={16} agirlik="cokKalin" numberOfLines={1}>{yer.ad}</Yazi>
                  <Yazi boyut={14} renk={kapali.has(yer.id) ? renk.uyari : renk.soluk} numberOfLines={1}>{yer.ilAd} · {kapali.has(yer.id) ? 'o saatte kapalı' : yer.molaDk === null ? '1 gece' : `${sureYaz(yer.molaDk)} mola`}</Yazi>
                </Pressable>
                <Yuvarlak ikon={ikonlar.carpi} ad={`${yer.ad}, plandan çıkar`} bas={() => degistir(yer.id)} boyut={42} zemin="transparent" />
              </View>
            );
          })}
          {!p.duraklar.length && (
            <View style={{ paddingLeft: 122, paddingVertical: 12, gap: 10 }}>
              <Yazi boyut={16}>Henüz mola seçmedin. Beğendiğin yerleri ekle, yolu biz dizelim.</Yazi>
            </View>
          )}
          {s === sayfalar - 1 && <Uc saat={saatYaz(p.varis)} ad={d.rota.bitis.ad} son />}
        </View>

        {sayfalar > 1 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 10 }}>
            <Yuvarlak ikon={ikonlar.sol} ad="Önceki molalar" bas={() => setSayfa(Math.max(0, s - 1))} boyut={42} zemin={renk.gri} />
            <Yazi agirlik="kalin">{s + 1} / {sayfalar}</Yazi>
            <Yuvarlak ikon={ikonlar.sag} ad="Sonraki molalar" bas={() => setSayfa(Math.min(sayfalar - 1, s + 1))} boyut={42} zemin={renk.gri} />
          </View>
        )}
        {p.duraklar.length ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Dugme yazi="Acıktım" tur="sade" bas={() => d.git('acim')} stil={{ paddingHorizontal: 20 }} />
            <Dugme yazi="Yola çık" ikon={ikonlar.ok} link={googleRota(d.rota.baslangic.ad, d.rota.bitis.ad, d.plan)} stil={{ flex: 1 }} />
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
