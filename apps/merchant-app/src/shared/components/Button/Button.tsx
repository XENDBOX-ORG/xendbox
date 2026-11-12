import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, type TextStyle, type ViewStyle } from 'react-native';

import { colors, fonts, fontSize, layout, lineHeight, radius, shadow, spacing } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'outline';

export type ButtonProps = {
  /** Text displayed inside the button. */
  label: string;
  /** Called when the button is pressed. */
  onPress?: () => void;
  /** Visual style of the button. */
  variant?: ButtonVariant;
  /** Disables interaction and dims the button. */
  disabled?: boolean;
  /** Shows a loading spinner instead of the label. */
  loading?: boolean;
  /** Icon rendered to the left of the label. */
  icon?: React.ReactNode;
  /** Gap between icon and label. */
  iconGap?: number;
  /** Makes the button fill the available width. */
  fullWidth?: boolean;
  /** Accessibility label for the button. */
  accessibilityLabel?: string;
  /** Test id for the button. */
  testID?: string;
};

const DEFAULT_ICON_GAP = 8;

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  iconGap = DEFAULT_ICON_GAP,
  fullWidth = false,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  return (
    <View style={wrapperStyle(fullWidth)}>
      <TouchableOpacity
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        accessibilityState={{ disabled, busy: loading }}
        disabled={disabled || loading}
        onPress={onPress}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={buttonStyle(variant, disabled, loading, fullWidth)}
        testID={testID}
      >
        {variant !== 'text' && <View style={shadowStyle} />}
        {loading ? (
          <ActivityIndicator
            color={variant === 'primary' ? colors.white : colors.ink}
            size="small"
            style={loadingIndicatorStyle}
          />
        ) : (
          <>
            {icon ? (
              <View style={[iconWrapperStyle, { marginRight: iconGap }]}>
                {icon}
              </View>
            ) : null}
            <Text style={labelStyle(variant, disabled, icon)}>{label}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const wrapperStyle = (fullWidth: boolean): ViewStyle =>
  fullWidth ? { alignSelf: 'stretch' as const, width: '100%' } : {};

const buttonStyle = (
  variant: ButtonVariant,
  disabled: boolean,
  loading: boolean,
  fullWidth: boolean,
): ViewStyle => ({
  alignItems: 'center' as const,
  borderRadius: radius.sm,
  flexDirection: 'row' as const,
  height: layout.ctaHeight,
  justifyContent: 'center' as const,
  paddingHorizontal: spacing.xl,
  ...baseVariantStyle(variant),
  ...(fullWidth ? { alignSelf: 'stretch' as const } : {}),
  ...(disabled ? { opacity: 0.5 } : {}),
  ...(loading ? { opacity: 0.85 } : {}),
});

const baseVariantStyle = (variant: ButtonVariant): ViewStyle => {
  if (variant === 'primary') {
    return { backgroundColor: colors.brand };
  }
  if (variant === 'secondary') {
    return { backgroundColor: colors.white, borderColor: colors.ink, borderWidth: 1 };
  }
  if (variant === 'outline') {
    return { backgroundColor: 'transparent', borderColor: colors.brand, borderWidth: 1 };
  }
  return { backgroundColor: 'transparent' };
};

const shadowStyle: ViewStyle = {
  backgroundColor: colors.shadow,
  borderRadius: radius.sm,
  height: '100%',
  left: shadow.hard.width,
  position: 'absolute',
  top: shadow.hard.height,
  width: '100%',
};

const iconWrapperStyle: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
};

const loadingIndicatorStyle: ViewStyle = {};

const labelStyle = (variant: ButtonVariant, disabled: boolean, icon?: React.ReactNode): TextStyle => ({
  fontFamily: fonts.semibold,
  fontSize: fontSize.lg,
  lineHeight: lineHeight.lg,
  ...(variant === 'primary' ? { color: colors.white } : {}),
  ...(variant === 'secondary' ? { color: colors.ink } : {}),
  ...(variant === 'text' ? { color: colors.brand } : {}),
  ...(variant === 'outline' ? { color: colors.brand } : {}),
  ...(disabled ? { opacity: 0.5 } : {}),
  ...(icon ? { marginLeft: 0 } : {}),
});
