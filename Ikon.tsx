import Svg, { Path } from 'react-native-svg';

export const ikonlar = {
  geri: 'M20 12H4M11 5l-7 7 7 7',
  ileri: 'M9 5l7 7-7 7',
  asagi: 'M6 9l6 6 6-6',
  arti: 'M12 5v14M5 12h14',
  eksi: 'M5 12h14',
  tik: 'M5 12.5l5 5L19 7',
  carpi: 'M5 5l14 14M19 5L5 19',
  degistir: 'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4',
  ara: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5',
  yol: 'M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3',
  plan: 'M5 4h14v17H5zM9 9h6M9 13h6M9 17h3',
};

export const Ikon = ({ d, renk, boyut = 24, kalinlik = 2.2 }: { d: string; renk: string; boyut?: number; kalinlik?: number }) => (
  <Svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none">
    <Path d={d} stroke={renk} strokeWidth={kalinlik} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
