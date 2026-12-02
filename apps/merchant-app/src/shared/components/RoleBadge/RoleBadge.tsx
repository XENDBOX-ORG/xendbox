import { StyleSheet, Text, View } from 'react-native';

import type { AccountRole } from '../../../roles/types';
import { getRoleDefinition } from '../../../roles/permissions';
import { colors, fonts, radius, spacing } from '../../theme';

export type RoleBadgeProps = {
  role: AccountRole;
};

export function RoleBadge({ role }: RoleBadgeProps) {
  const definition = getRoleDefinition(role);

  return (
    <View style={styles.badge}>
      <Text style={styles.label}>{definition.shortLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    color: colors.brandDark,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
});
