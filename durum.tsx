// Uygulamanın ortak durumu: hangi ekran açık, hangi şehirler seçili, hangi yerler planda.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler } from 'react-native';
import type { Ekran, Kategori, Rota, RotaYeri } from './tipler';
import { enKisaSira } from './plan';
import { iller, rotaBul } from './veri';

const ANAHTAR = 'yol-ustu/plan-v2';
type Uc = 'nereden' | 'nereye';

interface Durum {
  rota: Rota;
  ekran: Ekran; git: (e: Ekran) => void; geri: () => void;
  kategori: Kategori; setKategori: (k: Kategori) => void;
  kalkis: number; setKalkis: (dk: number) => void;
  yonDegistir: () => void;
  /** Şehir listesi hangi uç için açık? */
  secilenUc: Uc; sehirSor: (u: Uc) => void; sehirSec: (id: string) => void;
  /** Seçilen yerler, en kısa yol sırasında. */
  plan: RotaYeri[]; planda: string[]; planDegistir: (id: string) => void;
  boyut: { w: number; h: number };
  yer: RotaYeri; yerAc: (y: RotaYeri) => void;
}

const Baglam = createContext<Durum | null>(null);
export const useDurum = () => {
  const d = useContext(Baglam);
  if (!d) throw new Error('useDurum, DurumSaglayici içinde kullanılmalı');
  return d;
};

export function DurumSaglayici({ boyut, children }: { boyut: { w: number; h: number }; children: ReactNode }) {
  const [uclar, setUclar] = useState({ nereden: 'istanbul', nereye: 'izmir' });
  const [gecmis, setGecmis] = useState<Ekran[]>(['ara']);
  const [secilenUc, setSecilenUc] = useState<Uc>('nereden');
  const [kategori, setKategori] = useState<Kategori>('yemek');
  const [kalkis, setKalkis] = useState(9 * 60);
  const [secimler, setSecimler] = useState<string[]>([]);
  const [acikYer, setAcikYer] = useState<RotaYeri | null>(null);
  const [yuklendi, setYuklendi] = useState(false);

  const rota = useMemo(() => rotaBul(uclar.nereden, uclar.nereye), [uclar]);
  // Başka rotaya geçince o yolda olmayan yerler planda görünmez.
  const plan = useMemo(() => enKisaSira(rota, rota.yerler.filter((y) => secimler.includes(y.id))), [secimler, rota]);
  const planda = useMemo(() => plan.map((y) => y.id), [plan]);

  // Plan telefonda saklanır, uygulama kapanınca kaybolmaz.
  useEffect(() => {
    AsyncStorage.getItem(ANAHTAR)
      .then((ham) => {
        if (!ham) return;
        const k = JSON.parse(ham);
        const var_ = (id: unknown) => iller.some((i) => i.id === id);
        if (var_(k.nereden) && var_(k.nereye) && k.nereden !== k.nereye) setUclar({ nereden: k.nereden, nereye: k.nereye });
        if (Array.isArray(k.secimler)) setSecimler(k.secimler.filter((x: unknown) => typeof x === 'string'));
        if (typeof k.kalkis === 'number') setKalkis(k.kalkis);
      })
      .catch(() => {})
      .finally(() => setYuklendi(true));
  }, []);
  useEffect(() => {
    if (yuklendi) AsyncStorage.setItem(ANAHTAR, JSON.stringify({ ...uclar, secimler, kalkis })).catch(() => {});
  }, [uclar, secimler, kalkis, yuklendi]);

  const git = (e: Ekran) => setGecmis((g) => (g[g.length - 1] === e ? g : [...g.slice(-20), e]));
  const geri = () => setGecmis((g) => (g.length > 1 ? g.slice(0, -1) : g));

  // Android'in geri tuşu
  const derinlik = gecmis.length;
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => {
      if (derinlik < 2) return false;
      geri();
      return true;
    });
    return () => s.remove();
  }, [derinlik]);

  // Açık yerin km ve süresi hep şu anki rotadan okunur.
  const yer = rota.yerler.find((y) => y.id === acikYer?.id) ?? acikYer ?? rota.yerler[0];

  return (
    <Baglam.Provider value={{
      rota, ekran: gecmis[gecmis.length - 1], git, geri,
      kategori, setKategori, kalkis, setKalkis,
      yonDegistir: () => setUclar((u) => ({ nereden: u.nereye, nereye: u.nereden })),
      secilenUc, sehirSor: (u) => { setSecilenUc(u); git('sehir'); },
      sehirSec: (id) => {
        // Aynı şehir iki uca da seçilirse yön değiştirilir.
        setUclar((u) => {
          const diger = secilenUc === 'nereden' ? 'nereye' : 'nereden';
          return u[diger] === id ? { nereden: u.nereye, nereye: u.nereden } : { ...u, [secilenUc]: id };
        });
        geri();
      },
      boyut, plan, planda, planDegistir: (id) => setSecimler((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
      yer, yerAc: (y) => { setAcikYer(y); git('detay'); },
    }}>
      {children}
    </Baglam.Provider>
  );
}
