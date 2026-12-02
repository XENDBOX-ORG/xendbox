import Svg, { Path } from 'react-native-svg';

export type ChevronDownIconProps = {
  color?: string;
  height?: number;
  width?: number;
};

/**
 * Drop-down chevron from the "User type" Figma frame (node 6136:52553).
 */
export function ChevronDownIcon({
  color = '#000000',
  height = 9.07303,
  width = 15.7295,
}: ChevronDownIconProps) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 15.7295 9.07303"
      fill="none"
    >
      <Path
        d="M0.364769 0.341971L7.86477 8.34197L15.3648 0.341971"
        fill="none"
        stroke={color}
      />
    </Svg>
  );
}
