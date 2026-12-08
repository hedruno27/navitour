import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import { icons, type IconName } from './icons';

const SIZES = { sm: 18, md: 24, lg: 28 } as const;

type Props = {
  name: IconName;
  size?: keyof typeof SIZES;
  color?: string;
  /** Relleno (solo para `star` activa: sun400). */
  fill?: string;
};

/** Ícono de línea: trazo 2px, extremos redondeados, rejilla 24px. Decorativo: el texto vecino lleva el significado. */
export function Icon({ name, size = 'md', color = colors.navy900, fill = 'none' }: Props) {
  const px = SIZES[size];
  // aria-hidden en el View (no en el Svg): en web react-native-svg pasaría
  // `accessible` directo al <svg> del DOM y React lo rechaza.
  return (
    <View aria-hidden style={{ width: px, height: px }} pointerEvents="none">
      <Svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill={fill}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round">
        {icons[name].map(([type, props], i) => {
          if (type === 'path') return <Path key={i} {...props} />;
          if (type === 'circle') return <Circle key={i} {...props} />;
          return <Rect key={i} {...props} />;
        })}
      </Svg>
    </View>
  );
}

export type { IconName };
