import Svg, { Path } from 'react-native-svg';

export const ikonlar = {
  geri: 'M20 12H4M11 5l-7 7 7 7',
  sag: 'M9 5l7 7-7 7',
  sol: 'M15 5l-7 7 7 7',
  arti: 'M12 5v14M5 12h14',
  eksi: 'M5 12h14',
  tik: 'M5 12.5l5 5L19 7',
  carpi: 'M5 5l14 14M19 5L5 19',
  degistir: 'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4',
  saat: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  ok: 'M12 3l8 18-8-5-8 5z',
  paylas: 'M12 15V3M7 8l5-5 5 5M5 13v7h14v-7',
  sihir: 'M5 19L15 9M13 7l4 4M18 3v4M16 5h4M7 4v3M5.5 5.500h3M19 14v3M17.500 15.500h3',
};

export const Ikon = ({ d, renk, boyut = 24, kalinlik = 2.4 }: { d: string; renk: string; boyut?: number; kalinlik?: number }) => (
  <Svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none">
    <Path d={d} stroke={renk} strokeWidth={kalinlik} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
