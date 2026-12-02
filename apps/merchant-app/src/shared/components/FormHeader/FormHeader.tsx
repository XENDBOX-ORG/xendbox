import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, lineHeight } from '../../theme';
import { ChevronDownIcon } from '../Icons/ChevronDownIcon';
import { KebabIcon } from '../Icons/KebabIcon';

export type FormHeaderProps = {
  title: string;
  onBack: () => void;
  backTestID?: string;
  /** Renders the kebab action when provided. */
  onMenu?: () => void;
  menuTestID?: string;
  menuAccessibilityLabel?: string;
};

const ACTION_SIZE = 44;

/**
 * The back glyph is a chevron rotated 90°, so its visual width is 9.07pt even
 * though the unrotated asset is 15.73pt wide. Pulling the 44pt touch box out by
 * half the leftover keeps the glyph on the 16pt gutter.
 */
const GLYPH_PULL = (ACTION_SIZE - 9.07303) / 2;

/**
 * Title starts at 16 (gutter) + 15.73 (chevron asset) + 12 (gap) = 43.73pt.
 * The box above ends at 16 − GLYPH_PULL + 44, so compensate by this amount.
 */
const TITLE_OFFSET =
  16 + 15.7295 + 12 - (16 - GLYPH_PULL + ACTION_SIZE);

/**
 * Back + title + optional kebab. Both actions carry a full 44pt touch area
 * while the glyphs keep the 16pt gutter from the design.
 */
export function FormHeader({
  title,
  onBack,
  backTestID,
  onMenu,
  menuTestID,
  menuAccessibilityLabel = 'More options',
}: FormHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityLabel="Go back"
        accessibilityRole="button"
        onPress={onBack}
        style={({ pressed }) => [
          styles.action,
          styles.backAction,
          pressed && styles.pressed,
        ]}
        testID={backTestID}
      >
        <View style={styles.backIconSlot}>
          <View style={styles.backIconRotated}>
            <ChevronDownIcon color={colors.text} />
          </View>
        </View>
      </Pressable>

      <Text style={styles.title}>{title}</Text>

      {onMenu ? (
        <Pressable
          accessibilityLabel={menuAccessibilityLabel}
          accessibilityRole="button"
          onPress={onMenu}
          style={({ pressed }) => [
            styles.action,
            styles.menuAction,
            pressed && styles.pressed,
          ]}
          testID={menuTestID}
        >
          <KebabIcon color={colors.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    alignSelf: 'stretch',
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 23,
  },
  action: {
    alignItems: 'center',
    height: ACTION_SIZE,
    justifyContent: 'center',
    // Keeps the row as tall as the 22pt title instead of 44pt.
    marginVertical: -11,
    width: ACTION_SIZE,
  },
  backAction: {
    marginLeft: -GLYPH_PULL,
  },
  menuAction: {
    marginLeft: 'auto',
    // The 44pt box ends exactly at the viewport edge, which puts the 6pt glyph
    // ~17.5pt from the right — matching Figma's 357 edge without overflowing.
    marginRight: -16,
  },
  backIconSlot: {
    alignItems: 'center',
    height: 15.7295,
    justifyContent: 'center',
    width: 9.07303,
  },
  backIconRotated: {
    transform: [{ rotate: '90deg' }],
  },
  pressed: {
    opacity: 0.6,
  },
  title: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.section,
    lineHeight: lineHeight.section,
    marginLeft: TITLE_OFFSET,
  },
});
