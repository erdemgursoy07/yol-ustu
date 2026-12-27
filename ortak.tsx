// Birden çok ekranda kullanılan küçük parçalar.
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { kategoriBul, kategoriler, renk } from './tema';
import type { Kategori, RotaYeri } from './tipler';
import { googleBilgisi } from './veri';
import { Ikon, ikonlar } from './Ikon';
import { Yazi } from './Yazi';

export const sayiYaz = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const puanYaz = (n: number) => n.toFixed(1).replace('.', ',');

export function KategoriSekmeleri({ secili, sec }: { secili: Kategori; sec: (k: Kategori) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: renk.kagit }} accessibilityRole="tablist">
      {kategoriler.map((k) => {
        const acik = k.id === secili;
        const on = acik ? '#FFFFFF' : k.renk;
        return (
          <Pressable key={k.id} onPress={() => sec(k.id)} accessibilityRole="tab" accessibilityState={{ selected: acik }}
            style={{ flex: 1, height: 50, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: acik ? k.renk : renk.kagit }}>
            <Ikon d={k.ikon} renk={on} boyut={20} />
            <Yazi agirlik="kalin" renk={on}>{k.ad}</Yazi>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EkleDugmesi({ yer, planda, bas }: { yer: RotaYeri; planda: boolean; bas: () => void }) {
  return (
    <Pressable onPress={bas} accessibilityRole="button" accessibilityLabel={`${yer.ad}, ${planda ? 'plandan çıkar' : 'plana ekle'}`}
      style={{ width: 46, height: 46, borderRadius: 12, borderWidth: 2, borderColor: renk.yesil, backgroundColor: planda ? renk.yesil : renk.kagit, alignItems: 'center', justifyContent: 'center' }}>
      <Ikon d={planda ? ikonlar.tik : ikonlar.arti} renk={planda ? '#FFFFFF' : renk.yesil} boyut={22} kalinlik={3} />
    </Pressable>
  );
}

export function KategoriKutusu({ kategori, boyut = 38 }: { kategori: Kategori; boyut?: number }) {
  const k = kategoriBul(kategori);
  return (
    <View style={{ width: boyut, height: boyut, borderRadius: 8, backgroundColor: k.renk, alignItems: 'center', justifyContent: 'center' }}>
      <Ikon d={k.ikon} renk="#FFFFFF" boyut={22} />
    </View>
  );
}

export function YerSatiri({ yer, bas, bas2, planda, sol }: { yer: RotaYeri; bas: () => void; bas2: () => void; planda: boolean; sol: ReactNode }) {
  const g = googleBilgisi(yer.id);
  const alt = `${g ? `Google ${puanYaz(g.puan)} (${sayiYaz(g.yorum)}), ` : ''}yoldan ~${yer.sapmaDk} dk`;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Pressable onPress={bas} accessibilityRole="button" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 }}>
        {sol}
        <View style={{ flex: 1 }}>
          <Yazi boyut={17} agirlik="cokKalin">{yer.ad}</Yazi>
          <Yazi>{yer.ilAd}{yer.ozet === 'Merkez' ? '' : `, ${yer.ozet}`}</Yazi>
          <Yazi boyut={14} renk={renk.soluk}>{alt}</Yazi>
        </View>
      </Pressable>
      <EkleDugmesi yer={yer} planda={planda} bas={bas2} />
    </View>
  );
}

export function AnaDugme({ yazi, bas, cizgili, zemin = renk.yazi }: { yazi: string; bas: () => void; cizgili?: boolean; zemin?: string }) {
  return (
    <Pressable onPress={bas} accessibilityRole="button"
      style={{ minHeight: 56, borderRadius: 14, borderWidth: 2, borderColor: zemin, backgroundColor: cizgili ? renk.kagit : zemin, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
      <Yazi boyut={18} agirlik="cokKalin" renk={cizgili ? zemin : '#FFFFFF'}>{yazi}</Yazi>
    </Pressable>
  );
}
