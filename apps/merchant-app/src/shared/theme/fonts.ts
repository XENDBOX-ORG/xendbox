import InterBold from '../../../assets/fonts/Inter_700Bold.ttf';
import InterMedium from '../../../assets/fonts/Inter_500Medium.ttf';
import InterRegular from '../../../assets/fonts/Inter_400Regular.ttf';
import InterSemiBold from '../../../assets/fonts/Inter_600SemiBold.ttf';

/**
 * Fonts loaded by the splash screen and shared by the rest of the app.
 * Keep these keys in sync with `fonts` in `./index.ts`.
 */
export const FONT_MAP = {
  'Inter-Regular': InterRegular,
  'Inter-Medium': InterMedium,
  'Inter-SemiBold': InterSemiBold,
  'Inter-Bold': InterBold,
} as const;
