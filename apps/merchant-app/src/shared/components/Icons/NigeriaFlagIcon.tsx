import Svg, { Rect } from 'react-native-svg';

export type NigeriaFlagIconProps = {
  height?: number;
  width?: number;
};

/**
 * Nigerian flag from the country-code control in the account creation frames.
 */
export function NigeriaFlagIcon({
  height = 12,
  width = 16,
}: NigeriaFlagIconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 16 12" fill="none">
      <Rect width={16} height={12} fill="#FFFFFF" />
      <Rect width={5.3332} height={12} fill="#2FC053" />
      <Rect x={10.6668} width={5.3332} height={12} fill="#2FC053" />
    </Svg>
  );
}
