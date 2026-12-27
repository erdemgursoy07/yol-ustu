import { Text, type TextProps } from 'react-native';
import { renk as r } from './tema';

const aileler = {
  normal: 'Overpass_400Regular',
  orta: 'Overpass_600SemiBold',
  kalin: 'Overpass_700Bold',
  cokKalin: 'Overpass_800ExtraBold',
  siyah: 'Overpass_900Black',
};

interface Props extends TextProps { boyut?: number; agirlik?: keyof typeof aileler; renk?: string }

export function Yazi({ boyut = 15, agirlik = 'normal', renk = r.yazi, style, ...kalan }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...kalan}
      style={[{ fontFamily: aileler[agirlik], fontSize: boyut, lineHeight: Math.round(boyut * (boyut > 22 ? 1.15 : 1.35)), color: renk }, style]}
    />
  );
}
