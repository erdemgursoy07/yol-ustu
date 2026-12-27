// Uygulamanın ortak durumu: hangi ekran açık, hangi şehirler ve gün seçili, hangi yerler planda.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler } from 'react-native';
import type { Ekran, Kategori, Rota, RotaYeri } from './tipler';
import { bugun, enGec, gunEkle } from './gun';
import { enKisaSira, type SaatBul } from './plan';
import { iller, rotaBul, saatBulucu } from './veri';

const ANAHTAR = 'yol-ustu/plan-v3';
const TANITIM_ANAHTARI = 'yol-ustu/tanitim-v1';
const ESKI_ANAHTAR = 'yol-ustu/plan-v2';
type Uc = 'nereden' | 'nereye';
type Yon = 'gidis' | 'donus';
interface Yolculuk { secimler: string[]; kalkis: number; tarih: string }
interface Kayit { nereden: string; nereye: string; gidis: Yolculuk; donus: Yolculuk | null }

interface Durum {
  rota: Rota;
  ekran: Ekran; git: (e: Ekran) => void; geri: () => void;
  kategori: Kategori; setKategori: (k: Kategori) => void;
  kalkis: number; setKalkis: (dk: number) => void;
  /** Yola çıkılan gün. Geçmişte kalan gün bugüne çekilir. */
  tarih: string; setTarih: (g: string) => void; enErken: string;
  /** Seçilen güne göre çalışma saatleri. */
  saatBul: SaatBul;
  yonDegistir: () => void;
  /** Gidiş mi dönüş mü açık? */
  yon: Yon; donusVar: boolean; donuseGec: (varisGunu: string) => void; gidiseGec: () => void; donusSil: () => void;
  /** Dönüşte tekrar önerilmeyecek gidiş molaları. */
  gidisYerleri: string[];
  /** Şehir listesi hangi uç için açık? */
  secilenUc: Uc; sehirSor: (u: Uc) => void; sehirSec: (id: string) => void;
  /** Seçilen yerler, en kısa yol sırasında. */
  plan: RotaYeri[]; planda: string[]; planDegistir: (id: string) => void;
  /** Plandaki bir yeri başkasıyla değiştirir. */
  yerineKoy: (eski: string, yeni: string) => void;
  boyut: { w: number; h: number };
  /** İlk kullanım tanıtımı açık mı? */
  tanitim: boolean; tanitimAc: () => void; tanitimBitir: () => void;
  yer: RotaYeri; yerAc: (y: RotaYeri) => void;
}

const Baglam = createContext<Durum | null>(null);
export const useDurum = () => {
  const d = useContext(Baglam);
  if (!d) throw new Error('useDurum, DurumSaglayici içinde kullanılmalı');
  return d;
};

const yeniYolculuk = (): Yolculuk => ({ secimler: [], kalkis: 9 * 60, tarih: bugun() });

function yolculukOku(k: unknown): Yolculuk | null {
  if (!k || typeof k !== 'object') return null;
  const { secimler, kalkis, tarih } = k as Partial<Yolculuk>;
  return {
    secimler: Array.isArray(secimler) ? secimler.filter((x) => typeof x === 'string') : [],
    kalkis: typeof kalkis === 'number' ? kalkis : 9 * 60,
    tarih: typeof tarih === 'string' && /^\d{4}-\d\d-\d\d$/.test(tarih) ? tarih : bugun(),
  };
}

export function DurumSaglayici({ boyut, children }: { boyut: { w: number; h: number }; children: ReactNode }) {
  const [kayit, setKayit] = useState<Kayit>(() => ({ nereden: 'istanbul', nereye: 'izmir', gidis: yeniYolculuk(), donus: null }));
  const [yon, setYon] = useState<Yon>('gidis');
  const [gecmis, setGecmis] = useState<Ekran[]>(['ara']);
  const [secilenUc, setSecilenUc] = useState<Uc>('nereden');
  const [kategori, setKategori] = useState<Kategori>('yemek');
  const [acikYer, setAcikYer] = useState<RotaYeri | null>(null);
  const [yuklendi, setYuklendi] = useState(false);
  const [tanitim, setTanitim] = useState(false);

  // Tanıtım sadece ilk açılışta kendiliğinden çıkar.
  useEffect(() => {
    AsyncStorage.getItem(TANITIM_ANAHTARI).then((g) => { if (!g) setTanitim(true); }).catch(() => {});
  }, []);

  const donuste = yon === 'donus' && kayit.donus !== null;
  const { secimler, kalkis, tarih: istenen } = donuste ? kayit.donus! : kayit.gidis;
  const gidisGunu = enGec(kayit.gidis.tarih, bugun());
  const enErken = donuste ? gidisGunu : bugun();
  const tarih = enGec(istenen, enErken);

  const rota = useMemo(() => (donuste ? rotaBul(kayit.nereye, kayit.nereden) : rotaBul(kayit.nereden, kayit.nereye)), [kayit.nereden, kayit.nereye, donuste]);
  // Başka rotaya geçince o yolda olmayan yerler planda görünmez.
  const plan = useMemo(() => enKisaSira(rota, rota.yerler.filter((y) => secimler.includes(y.id))), [secimler, rota]);
  const planda = useMemo(() => plan.map((y) => y.id), [plan]);
  const saatBul = useMemo(() => saatBulucu(tarih), [tarih]);
  const gidisYerleri = useMemo(() => (donuste ? kayit.gidis.secimler : []), [donuste, kayit.gidis.secimler]);

  // Plan telefonda saklanır, uygulama kapanınca kaybolmaz.
  useEffect(() => {
    (async () => {
      try {
        const ham = (await AsyncStorage.getItem(ANAHTAR)) ?? (await AsyncStorage.getItem(ESKI_ANAHTAR));
        if (!ham) return;
        const k = JSON.parse(ham);
        const var_ = (id: unknown) => iller.some((i) => i.id === id);
        if (!var_(k.nereden) || !var_(k.nereye) || k.nereden === k.nereye) return;
        // Eski sürümde seçimler doğrudan en üstte duruyordu.
        setKayit({ nereden: k.nereden, nereye: k.nereye, gidis: yolculukOku(k.gidis ?? k) ?? yeniYolculuk(), donus: yolculukOku(k.donus) });
      } catch { /* bozuk kayıt: baştan başla */ } finally { setYuklendi(true); }
    })();
  }, []);
  useEffect(() => {
    if (yuklendi) AsyncStorage.setItem(ANAHTAR, JSON.stringify(kayit)).catch(() => {});
  }, [kayit, yuklendi]);

  const degistir = (f: (y: Yolculuk) => Partial<Yolculuk>) => setKayit((k) => {
    const hangi: Yon = donuste ? 'donus' : 'gidis';
    const eski = k[hangi] ?? k.gidis;
    return { ...k, [hangi]: { ...eski, ...f(eski) } };
  });
  const git = (e: Ekran) => setGecmis((g) => (g[g.length - 1] === e ? g : [...g.slice(-20), e]));
  const geri = () => {
    // İlk ekran hep gidişi gösterir.
    if (gecmis[gecmis.length - 2] === 'ara') setYon('gidis');
    setGecmis((g) => (g.length > 1 ? g.slice(0, -1) : g));
  };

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
      kategori, setKategori, kalkis, setKalkis: (dk) => degistir(() => ({ kalkis: dk })),
      tarih, setTarih: (g) => degistir(() => ({ tarih: g })), enErken, saatBul,
      yonDegistir: () => setKayit((k) => ({ ...k, nereden: k.nereye, nereye: k.nereden, donus: null })),
      yon: donuste ? 'donus' : 'gidis', donusVar: kayit.donus !== null, gidisYerleri,
      donuseGec: (varisGunu) => {
        if (!kayit.donus) {
          setKayit((k) => ({ ...k, donus: { secimler: [], kalkis: 9 * 60, tarih: gunEkle(varisGunu, 1) } }));
          git('gun');
        }
        setYon('donus');
      },
      gidiseGec: () => setYon('gidis'),
      donusSil: () => { setYon('gidis'); setKayit((k) => ({ ...k, donus: null })); },
      secilenUc, sehirSor: (u) => { setSecilenUc(u); git('sehir'); },
      sehirSec: (id) => {
        // Aynı şehir iki uca da seçilirse yön değiştirilir. Şehir değişince eski dönüş planı geçersizdir.
        setKayit((k) => {
          if (k[secilenUc] === id) return k;
          const diger = secilenUc === 'nereden' ? 'nereye' : 'nereden';
          return k[diger] === id ? { ...k, nereden: k.nereye, nereye: k.nereden, donus: null } : { ...k, [secilenUc]: id, donus: null };
        });
        geri();
      },
      tanitim, tanitimAc: () => setTanitim(true),
      tanitimBitir: () => { setTanitim(false); AsyncStorage.setItem(TANITIM_ANAHTARI, '1').catch(() => {}); },
      boyut, plan, planda,
      planDegistir: (id) => degistir(({ secimler: p }) => ({ secimler: p.includes(id) ? p.filter((x) => x !== id) : [...p, id] })),
      yerineKoy: (eski, yeni) => degistir(({ secimler: p }) => ({ secimler: [...p.filter((x) => x !== eski && x !== yeni), yeni] })),
      yer, yerAc: (y) => { setAcikYer(y); git('detay'); },
    }}>
      {children}
    </Baglam.Provider>
  );
}
