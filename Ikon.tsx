import Svg, { Path } from 'react-native-svg';
import type { HavaTuru } from './hava';

export const ikonlar = {
  geri: 'M20 12H4M11 5l-7 7 7 7',
  sag: 'M9 5l7 7-7 7',
  sol: 'M15 5l-7 7 7 7',
  bilgi: 'M12 11v7M12 6.500v.01',
  arti: 'M12 5v14M5 12h14',
  eksi: 'M5 12h14',
  tik: 'M5 12.5l5 5L19 7',
  carpi: 'M5 5l14 14M19 5L5 19',
  degistir: 'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4',
  saat: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  ok: 'M12 3l8 18-8-5-8 5z',
  paylas: 'M12 15V3M7 8l5-5 5 5M5 13v7h14v-7',
  plan: 'M6 6.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M18 22.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8.500 4H15a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h6.500',
  hediye: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S9.500 2 12 7c2.500-5 5-4 5-2.500S15 7 12 7',
  donus: 'M4 9h11a5 5 0 0 1 0 10H9M8 5L4 9l4 4',
  takvim: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',
  sihir: 'M5 19L15 9M13 7l4 4M18 3v4M16 5h4M7 4v3M5.5 5.500h3M19 14v3M17.500 15.500h3',
};

const BULUT = 'M7 15a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17.500 15z';
export const havaIkon: Record<HavaTuru, string> = {
  acik: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  bulut: 'M7 18a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17.500 18z',
  yagmur: `${BULUT}M8 18.500l-1 3M12.500 18.500l-1 3M17 18.500l-1 3`,
  kar: `${BULUT}M8 19v.01M12 21v.01M16 19v.01M12 18v.01M8 22v.01M16 22v.01`,
  sis: 'M4 8h16M6 12h14M4 16h12M8 20h12',
  firtina: `${BULUT}M13 14l-3 4h4l-3 4`,
};

export const Ikon = ({ d, renk, boyut = 24, kalinlik = 2.4 }: { d: string; renk: string; boyut?: number; kalinlik?: number }) => (
  <Svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none">
    <Path d={d} stroke={renk} strokeWidth={kalinlik} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
