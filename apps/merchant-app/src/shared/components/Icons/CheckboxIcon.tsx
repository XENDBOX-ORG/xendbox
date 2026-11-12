import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '../../theme';

export type CheckboxIconProps = {
  checked?: boolean;
  size?: number;
};

/**
 * Checkbox from the Individual/Merchant account creation Figma frames.
 */
export function CheckboxIcon({
  checked = false,
  size = 20,
}: CheckboxIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Rect
        x={0.5}
        y={0.5}
        width={19}
        height={19}
        rx={3.5}
        fill={checked ? colors.brand : colors.white}
        stroke={checked ? colors.brand : '#000000'}
        strokeWidth={checked ? 0 : 1}
      />
      {checked ? (
        <Path
          d="M4 9.76471L7.43991 13.2721C7.83194 13.6718 8.47575 13.6718 8.86778 13.2721L16 6"
          stroke={colors.white}
          strokeLinecap="round"
          strokeWidth={2}
        />
      ) : null}
    </Svg>
  );
}
