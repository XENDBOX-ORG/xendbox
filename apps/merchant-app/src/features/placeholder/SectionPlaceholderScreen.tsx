import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { SectionDefinition } from '../../roles/types';
import { Screen } from '../../shared/components/Screen/Screen';
import { colors, fonts, radius, spacing } from '../../shared/theme';

export type SectionPlaceholderScreenProps = {
  section: SectionDefinition;
};

export function SectionPlaceholderScreen({
  section,
}: SectionPlaceholderScreenProps) {
  const entity = section.permission.split('.')[0];

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>{entity.toUpperCase()}</Text>
        <Text style={styles.title}>{section.title}</Text>
        <Text style={styles.description}>{section.description}</Text>

        <View style={styles.note}>
          <Text style={styles.noteTitle}>Screen ready for design</Text>
          <Text style={styles.noteBody}>
            This route is already registered and protected. Replace this
            placeholder with the supplied design for this role.
          </Text>
          <Text style={styles.meta}>Route: {section.key}</Text>
          <Text style={styles.meta}>Access: {section.permission}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  eyebrow: {
    color: colors.brand,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.8,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    marginTop: spacing.sm,
  },
  description: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  note: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  noteTitle: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  noteBody: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.md,
  },
});
