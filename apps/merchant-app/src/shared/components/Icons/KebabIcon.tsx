import Svg, { Circle } from 'react-native-svg';

export type KebabIconProps = {
  color?: string;
  height?: number;
  width?: number;
};

/**
 * Vertical overflow ("kebab") glyph from the Figma Menu frame (node 7239:22430):
 * three 6px dots with 3.69px gaps.
 */
export function KebabIcon({
  color = '#000000',
  height = 25.3846,
  width = 6,
}: KebabIconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 6 25.3846" fill="none">
      <Circle cx={3} cy={3} r={3} fill={color} />
      <Circle cx={3} cy={12.6923} r={3} fill={color} />
      <Circle cx={3} cy={22.3846} r={3} fill={color} />
    </Svg>
  );
}
