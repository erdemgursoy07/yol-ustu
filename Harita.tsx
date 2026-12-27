// Ekranın arkasını kaplayan Türkiye haritası. Rotaya yakınlaşır, levhanın altında kalan yeri kullanmaz.
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Path } from 'react-native-svg';
import { kategoriBul, renk } from './tema';
import type { Rota, RotaYeri } from './tipler';
import { ilHarita } from './veri';
import { ikonlar } from './Ikon';
import { Yazi } from './Yazi';

type Konum = { enlem: number; boylam: number };
type Kutu = { x: number; y: number; w: number; h: number };
// harita.json bu izdüşümle üretildi.
const izdusum = (p: Konum) => ({ x: (p.boylam - 25.5) * 0.78 * 40, y: (42.3 - p.enlem) * 40 });

const Iller = memo(({ olcek }: { olcek: number }) => (
  <>
    {Object.entries(ilHarita).map(([id, d]) => (
      <Path key={id} d={d} fill={renk.kara} stroke={renk.sinir} strokeWidth={1.2 / olcek} strokeLinejoin="round" />
    ))}
  </>
));

export interface HaritaProps {
  rota: Rota;
  boyut: { w: number; h: number };
  /** Üst şerit ve levhanın kapladığı yükseklikler. */
  ust: number;
  alt: number;
  yerler?: RotaYeri[];
  secili?: string;
  /** Seçili iğnenin yanındaki yazı. */
  etiket?: string;
  planda?: string[];
  ben?: Konum | null;
  /** Sadece bu noktalara yakınlaş. */
  odak?: Konum[];
  ac?: (y: RotaYeri) => void;
}

export function Harita({ rota, boyut, ust: ustSerit, alt, yerler = [], secili, etiket, planda = [], ben, odak, ac }: HaritaProps) {
  const ust = ustSerit + useSafeAreaInsets().top;
  const g = useMemo(() => {
    const noktalar = (odak ?? [...rota.cizgi, ...yerler]).map(izdusum);
    const xs = noktalar.map((p) => p.x);
    const ys = noktalar.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const pay = { yan: 52, ust: ust + 56, alt: 34 };
    const yer = { w: boyut.w - 2 * pay.yan, h: Math.max(40, boyut.h - alt - pay.ust - pay.alt) };
    const olcek = Math.min(yer.w / Math.max(x1 - x0, 1), yer.h / Math.max(y1 - y0, 1), odak ? 10 : 7);
    const kayX = boyut.w / 2 - ((x0 + x1) / 2) * olcek;
    const kayY = pay.ust + yer.h / 2 - ((y0 + y1) / 2) * olcek;
    const ekran = (p: Konum) => { const q = izdusum(p); return { x: q.x * olcek + kayX, y: q.y * olcek + kayY }; };

    // Yumuşak kıvrımlı yol
    const q = rota.cizgi.map(ekran);
    let yol = `M${q[0].x.toFixed(1)} ${q[0].y.toFixed(1)}`;
    for (let i = 0; i < q.length - 1; i++) {
      const [a, b, c, d] = [q[Math.max(i - 1, 0)], q[i], q[i + 1], q[Math.min(i + 2, q.length - 1)]];
      const k = 0.16;
      yol += `C${[b.x + (c.x - a.x) * k, b.y + (c.y - a.y) * k, c.x - (d.x - b.x) * k, c.y - (d.y - b.y) * k, c.x, c.y].map((n) => n.toFixed(1)).join(' ')}`;
    }

    // Üst üste binen iğneleri yana aç; seçili olan en üstte çizilir.
    const igneler = yerler.map((y) => ({ yer: y, ...ekran(y) }));
    for (let tur = 0; tur < 8; tur++) {
      for (let i = 0; i < igneler.length; i++) for (let k = i + 1; k < igneler.length; k++) {
        const [a, b] = [igneler[i], igneler[k]];
        if (Math.abs(a.y - b.y) < 40 && Math.abs(a.x - b.x) < 32) {
          const it = (32 - Math.abs(a.x - b.x)) / 2 + 0.5;
          const yon = a.x <= b.x ? 1 : -1;
          a.x -= yon * it;
          b.x += yon * it;
        }
      }
    }
    igneler.forEach((p) => { p.x = Math.min(boyut.w - 24, Math.max(24, p.x)); });

    const dolu: Kutu[] = igneler.map((p) => ({ x: p.x - 22, y: p.y - 50, w: 44, h: 52 }));
    const etiketYeri = (x: number, y: number, yazi: string, bosluk: number) => {
      const w = yazi.length * 8.6 + 22;
      const h = 28;
      const adaylar = [
        { x: x - bosluk - w, y: y - h / 2 }, { x: x + bosluk, y: y - h / 2 }, { x: x - w / 2, y: y + 16 }, { x: x - w / 2, y: y - 16 - h },
      ].map((k) => ({ ...k, w, h }));
      const uygun = (k: Kutu) => k.x > 6 && k.x + w < boyut.w - 6 && k.y > ust + 4 && k.y + h < boyut.h - alt - 4
        && !dolu.some((o) => k.x < o.x + o.w && k.x + k.w > o.x && k.y < o.y + o.h && k.y + k.h > o.y);
      const s = adaylar.find(uygun);
      if (s) dolu.push(s);
      return s;
    };
    // Önce seçili iğnenin etiketi yerleşir, sonra şehir adları.
    const s = igneler.find((p) => p.yer.id === secili);
    let seciliEtiket: { x: number; y: number } | null = null;
    if (s && etiket) {
      const w = etiket.length * 8.6 + 22;
      dolu.push({ x: s.x - 30, y: s.y - 70, w: 60, h: 70 });
      const adaylar = [
        { x: s.x + 33, y: s.y - 58 }, { x: s.x - 33 - w, y: s.y - 58 }, { x: s.x - w / 2, y: s.y + 10 },
        { x: s.x + 33, y: s.y - 24 }, { x: s.x - 33 - w, y: s.y - 24 }, { x: s.x - w / 2, y: s.y - 104 },
      ];
      seciliEtiket = adaylar.find((k) => k.x > 6 && k.x + w < boyut.w - 6 && k.y > ust && k.y + 28 < boyut.h - alt
        && !dolu.some((o) => k.x < o.x + o.w && k.x + w > o.x && k.y < o.y + o.h && k.y + 28 > o.y)) ?? null;
      if (seciliEtiket) dolu.push({ ...seciliEtiket, w, h: 28 });
    }
    const uclar = [rota.baslangic, rota.bitis].map((il, i) => {
      const p = ekran(il);
      return { il, son: i === 1, ...p, kutu: etiketYeri(p.x, p.y, il.ad, 18) };
    });
    return { olcek, kayX, kayY, yol, igneler, uclar, seciliEtiket, ben: ben ? ekran(ben) : null };
  }, [rota, boyut.w, boyut.h, ust, alt, yerler, secili, etiket, ben, odak]);

  const sirali = [...g.igneler].sort((a, b) => Number(a.yer.id === secili) - Number(b.yer.id === secili) || a.y - b.y);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: renk.deniz, overflow: 'hidden' }]}>
      <Svg width={boyut.w} height={boyut.h}>
        <G transform={`translate(${g.kayX} ${g.kayY}) scale(${g.olcek})`}><Iller olcek={g.olcek} /></G>
        <Path d={g.yol} fill="none" stroke="#FFFFFF" strokeWidth={17} strokeLinejoin="round" strokeLinecap="round" />
        <Path d={g.yol} fill="none" stroke={renk.yazi} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
        <Path d={g.yol} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeDasharray={[9, 8]} />
      </Svg>
      {g.uclar.map((u) => (
        <View key={u.il.id} pointerEvents="none" style={{ position: 'absolute', left: u.x - 14, top: u.y - 14, width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 5, borderColor: renk.yazi, backgroundColor: u.son ? renk.turuncu : '#FFFFFF' }} />
        </View>
      ))}
      {g.uclar.map((u) => u.kutu && <Etiket key={`e${u.il.id}`} x={u.kutu.x} y={u.kutu.y} w={u.kutu.w} yazi={u.il.ad} koyu />)}
      {sirali.map((p) => {
        const buyuk = p.yer.id === secili;
        const w = buyuk ? 58 : 42;
        const h = w * 1.2;
        const k = kategoriBul(p.yer.kategori);
        const ekli = planda.includes(p.yer.id);
        return (
          <Pressable key={p.yer.id} disabled={!ac} onPress={() => ac?.(p.yer)} accessibilityRole="button" accessibilityLabel={`${p.yer.ad}, ${p.yer.ilAd}`}
            style={{ position: 'absolute', left: p.x - w / 2, top: p.y - h, width: w, height: h }}>
            <Svg width={w} height={h} viewBox="0 0 46 55">
              <Path d="M23 53C23 53 3 34 3 22A20 20 0 0 1 43 22C43 34 23 53 23 53Z" fill={k.renk} stroke="#FFFFFF" strokeWidth={3} />
              <G transform="translate(11 10)"><Path d={k.ikon} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></G>
            </Svg>
            {ekli && (
              <View style={{ position: 'absolute', right: -4, top: -4, width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: renk.yazi, alignItems: 'center', justifyContent: 'center' }}>
                <Svg width={11} height={11} viewBox="0 0 24 24"><Path d={ikonlar.tik} stroke="#FFFFFF" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
              </View>
            )}
          </Pressable>
        );
      })}
      {g.seciliEtiket && etiket && <Etiket x={g.seciliEtiket.x} y={g.seciliEtiket.y} w={etiket.length * 8.6 + 22} yazi={etiket} />}
      {g.ben && (
        <View pointerEvents="none" accessibilityLabel="Buradasın" style={{ position: 'absolute', left: g.ben.x - 20, top: g.ben.y - 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(42,85,165,0.25)', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 4, borderColor: '#FFFFFF', backgroundColor: '#2A55A5' }} />
        </View>
      )}
    </View>
  );
}

const Etiket = ({ x, y, w, yazi, koyu }: { x: number; y: number; w: number; yazi: string; koyu?: boolean }) => (
  <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, width: w, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: koyu ? renk.yazi : '#FFFFFF', boxShadow: '0 2px 8px rgba(16,35,27,0.18)' }}>
    <Yazi boyut={14} agirlik="cokKalin" renk={koyu ? '#FFFFFF' : renk.yazi} numberOfLines={1} maxFontSizeMultiplier={1}>{yazi}</Yazi>
  </View>
);
