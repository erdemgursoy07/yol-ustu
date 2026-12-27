import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { kategoriBul, renk } from './tema';
import type { Rota, RotaYeri } from './tipler';
import { ilHarita } from './veri';
import { Yazi } from './Yazi';

type Kutu = { x: number; y: number; w: number; h: number };
type Konum = { enlem: number; boylam: number };
// harita.json bu izdüşümle üretildi.
const izdusum = (p: Konum) => ({ x: (p.boylam - 25.5) * 0.78 * 40, y: (42.3 - p.enlem) * 40 });

interface Props { rota: Rota; yerler: RotaYeri[]; genislik: number; yukseklik: number; ac: (y: RotaYeri) => void }

/** Türkiye haritası, seçilen rotaya yakınlaşmış halde. */
export function TurkiyeHaritasi({ rota, yerler, genislik, yukseklik, ac }: Props) {
  const g = useMemo(() => {
    const noktalar = [...rota.cizgi, ...yerler].map(izdusum);
    const xs = noktalar.map((p) => p.x);
    const ys = noktalar.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    // Pin ve etiketler için kenarlarda boşluk (piksel).
    const pay = { yan: 44, ust: 34, alt: 34 };
    const olcek = Math.min((genislik - 2 * pay.yan) / Math.max(x1 - x0, 8), (yukseklik - pay.ust - pay.alt) / Math.max(y1 - y0, 8), 7);
    const kayX = genislik / 2 - ((x0 + x1) / 2) * olcek;
    const kayY = (yukseklik + pay.ust - pay.alt) / 2 - ((y0 + y1) / 2) * olcek;
    const ekran = (p: Konum) => { const q = izdusum(p); return { x: q.x * olcek + kayX, y: q.y * olcek + kayY }; };
    const pinler = yerler.map((y, i) => ({ yer: y, no: i + 1, ...ekran(y) })).sort((a, b) => a.y - b.y);
    // Sadece birbirinin üstüne binen pinleri ayır.
    for (let i = 1; i < pinler.length; i++) {
      for (let k = 0; k < i; k++) {
        if (Math.abs(pinler[i].x - pinler[k].x) < 34 && pinler[i].y - pinler[k].y < 34) pinler[i].y = pinler[k].y + 34;
      }
    }
    // Etiketi çakışmayan ilk yere koy: sağ, sol, alt, üst.
    const dolu: Kutu[] = pinler.map((p) => ({ x: p.x - 17, y: p.y - 17, w: 34, h: 34 }));
    const etiketle = (x: number, y: number, yazi: string, bosluk: number): Kutu => {
      const w = yazi.length * 7.6 + 16;
      const h = 22;
      const adaylar = [
        { x: x + bosluk, y: y - h / 2 }, { x: x - bosluk - w, y: y - h / 2 },
        { x: x - w / 2, y: y + bosluk }, { x: x - w / 2, y: y - bosluk - h },
      ].map((k) => ({ ...k, w, h }));
      const uygun = (k: Kutu) => k.x > 2 && k.x + w < genislik - 2 && k.y > 2 && k.y + h < yukseklik - 2
        && !dolu.some((o) => k.x < o.x + o.w && k.x + k.w > o.x && k.y < o.y + o.h && k.y + k.h > o.y);
      const secilen = adaylar.find(uygun) ?? adaylar[0];
      dolu.push(secilen);
      return secilen;
    };
    const etiketler = pinler.map((p) => ({ yazi: p.yer.ilAd, kalin: false, ...etiketle(p.x, p.y, p.yer.ilAd, 20) }));
    const pinli = new Set(yerler.map((y) => y.il));
    for (const il of [rota.baslangic, rota.bitis]) {
      const q = ekran(il);
      if (!pinli.has(il.id)) etiketler.push({ yazi: il.ad, kalin: true, ...etiketle(q.x, q.y, il.ad, 11) });
    }
    return { olcek, kayX, kayY, ekran, pinler, etiketler };
  }, [rota, yerler, genislik, yukseklik]);

  const yolD = rota.cizgi.map((p, i) => { const q = g.ekran(p); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join('');
  const ustunde = new Set(rota.iller.map((i) => i.il.id));
  const uclar = [rota.baslangic, rota.bitis].map((il) => ({ il, ...g.ekran(il) }));

  return (
    <View style={{ height: yukseklik, overflow: 'hidden', backgroundColor: renk.disari }}>
      <Svg width={genislik} height={yukseklik} accessibilityLabel={`${rota.baslangic.ad} ${rota.bitis.ad} rotası haritası`}>
        <G transform={`translate(${g.kayX} ${g.kayY}) scale(${g.olcek})`}>
          {Object.entries(ilHarita).map(([id, d]) => (
            <Path key={id} d={d} fill={ustunde.has(id) ? renk.yolIli : renk.il} stroke={renk.cizgi} strokeWidth={1 / g.olcek} />
          ))}
        </G>
        <Path d={yolD} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        <Path d={yolD} fill="none" stroke={renk.yesil} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
        {uclar.map((u) => <Circle key={u.il.id} cx={u.x} cy={u.y} r={6} fill="#FFFFFF" stroke={renk.yazi} strokeWidth={3} />)}
      </Svg>
      {g.etiketler.map((e, i) => (
        <View key={i} pointerEvents="none" style={{ position: 'absolute', left: e.x, top: e.y, width: e.w, height: e.h, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: e.kalin ? renk.yazi : '#FFFFFF' }}>
          <Yazi boyut={13} agirlik="kalin" renk={e.kalin ? '#FFFFFF' : renk.yazi} numberOfLines={1} maxFontSizeMultiplier={1}>{e.yazi}</Yazi>
        </View>
      ))}
      {g.pinler.map((p) => (
        <Pressable key={p.yer.id} onPress={() => ac(p.yer)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${p.no}. ${p.yer.ad}, ${p.yer.ilAd}`}
          style={{ position: 'absolute', left: p.x - 16, top: p.y - 16, width: 32, height: 32, borderRadius: 9, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: kategoriBul(p.yer.kategori).renk, alignItems: 'center', justifyContent: 'center' }}>
          <Yazi boyut={17} agirlik="siyah" renk="#FFFFFF" maxFontSizeMultiplier={1}>{p.no}</Yazi>
        </Pressable>
      ))}
    </View>
  );
}
