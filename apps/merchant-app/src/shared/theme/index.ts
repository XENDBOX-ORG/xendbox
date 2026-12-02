export const colors = {
  brand: '#FF6A00',
  brandDark: '#C2410C',
  brandTint: '#FFF3EB',
  ink: '#000000',
  inkSoft: 'rgba(0, 0, 0, 0.6)',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#000000',
  textMuted: '#666666',
  border: '#000000',
  white: '#FFFFFF',
  success: '#2FC053',
  successSoft: '#E9F7EE',
  warning: '#FFCC00',
  danger: '#F14141',
  dangerSoft: '#FFF2F2',
  overlay: 'rgba(15, 23, 42, 0.06)',
  shadow: '#000000',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  gutter: 16,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const layout = {
  screenWidth: 375,
  contentWidth: 343,
  ctaHeight: 47,
  inputMinHeight: 49,
} as const;

export const shadow = {
  hard: { width: 4, height: 4, color: '#000000' },
} as const;

export { FONT_MAP } from './fonts';

export const fonts = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
} as const;

export const fontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  lg: 16,
  xl: 18,
  section: 18,
  heading: 24,
  display: 32,
} as const;

export const lineHeight = {
  xs: 12,
  sm: 14,
  base: 17,
  lg: 19,
  xl: 22,
  section: 22,
  heading: 29,
  display: 39,
} as const;
