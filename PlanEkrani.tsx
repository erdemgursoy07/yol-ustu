import type { ReactNode } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { Ikon, ikonlar } from './Ikon';
import { AnaDugme, KategoriKutusu } from './ortak';
import { Yazi } from './Yazi';
import { useDurum } from './durum';
import { googleRota } from './haritaLinki';
import { planYap, saatYaz, sureYaz } from './plan';
import { renk } from './tema';

const Satir = ({ saat, alt, children }: { saat: string; alt?: string; children: ReactNode }) => (
  <View style={{ flexDirection: 'row', gap: 14 }}>
    <View style={{ width: 54 }}>
      <Yazi boyut={18} agirlik="cokKalin">{saat}</Yazi>
      {alt && <Yazi boyut={14} renk={renk.soluk}>{alt}</Yazi>}
    </View>
    <View style={{ flex: 1 }}>{children}</View>
  </View>
);

export function PlanEkrani() {
  const d = useDurum();
  const p = planYap(d.rota, d.plan, d.kalkis);
  const gun = p.gunFarki === 0 ? '' : p.gunFarki === 1 ? ' (ertesi gün)' : ` (${p.gunFarki} gün sonra)`;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: renk.yesil, padding: 20, gap: 4 }}>
        <Yazi boyut={28} agirlik="siyah" renk="#FFFFFF" accessibilityRole="header">Yolculuk planım</Yazi>
        <Yazi boyut={16} renk="#FFFFFF">{d.rota.baslangic.ad} – {d.rota.bitis.ad}, {p.duraklar.length} mola, toplam {sureYaz(p.toplamDk)}</Yazi>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, gap: 16, flexGrow: 1 }}>
        <Satir saat={saatYaz(d.kalkis)}><Yazi boyut={18} agirlik="cokKalin">{d.rota.baslangic.ad}, yola çıkış</Yazi></Satir>
        {p.duraklar.map(({ yer, varis, ayrilis }) => (
          <Satir key={yer.id} saat={saatYaz(varis)} alt={saatYaz(ayrilis)}>
            <View style={{ backgroundColor: renk.kagit, borderRadius: 12, paddingVertical: 6, paddingLeft: 8, paddingRight: 4, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <KategoriKutusu kategori={yer.kategori} boyut={40} />
              <Pressable onPress={() => d.yerAc(yer)} accessibilityRole="button" style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}>
                <Yazi agirlik="cokKalin">{yer.ad}</Yazi>
                <Yazi boyut={14} renk={renk.soluk}>{yer.ilAd}, {yer.molaDk === null ? '1 gece' : sureYaz(yer.molaDk)}</Yazi>
              </Pressable>
              <Pressable onPress={() => d.planDegistir(yer.id)} accessibilityRole="button" accessibilityLabel={`${yer.ad}, plandan çıkar`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ikon d={ikonlar.carpi} renk={renk.soluk} boyut={20} kalinlik={2.6} />
              </Pressable>
            </View>
          </Satir>
        ))}
        {p.duraklar.length === 0 && (
          <Yazi style={{ marginLeft: 68 }}>Henüz mola yok. Rota ekranında beğendiğin yerin yanındaki artıya dokun.</Yazi>
        )}
        <Satir saat={saatYaz(p.varis)}><Yazi boyut={18} agirlik="cokKalin">{d.rota.bitis.ad}, varış{gun}</Yazi></Satir>
        <View style={{ flex: 1 }} />
        <Yazi boyut={14} renk={renk.soluk}>Süreler yaklaşıktır. Canlı trafik, yola çıkınca harita uygulamasından gelir.</Yazi>
        <AnaDugme yazi="Google Haritalar'da başlat" bas={() => Linking.openURL(googleRota(d.rota.baslangic.ad, d.rota.bitis.ad, p.duraklar.map((x) => x.yer)))} />
      </ScrollView>
    </View>
  );
}
