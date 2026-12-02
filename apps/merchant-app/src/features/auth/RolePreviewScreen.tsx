import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSession } from '../../auth/SessionProvider';
import { ROLE_GROUPS } from '../../roles/config';
import { getRoleDefinition } from '../../roles/permissions';
import { Screen } from '../../shared/components/Screen/Screen';
import { colors, fonts, radius, spacing } from '../../shared/theme';

export function RolePreviewScreen() {
  const { signInAs } = useSession();

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>XENDBOX</Text>
        <Text style={styles.title}>Preview a workspace</Text>
        <Text style={styles.subtitle}>
          Choose a role to see the pages that role can access. Authentication
          will replace this screen, and each account will resolve to one role.
        </Text>

        {ROLE_GROUPS.map((group) => (
          <View key={group.entity} style={styles.group}>
            <Text style={styles.groupTitle}>{group.label}</Text>
            {group.roles.map((roleId) => {
              const role = getRoleDefinition(roleId);

              return (
                <Pressable
                  key={role.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Preview as ${role.label}`}
                  onPress={() => signInAs(role.id)}
                  style={({ pressed }) => [
                    styles.roleCard,
                    pressed && styles.roleCardPressed,
                  ]}
                >
                  <View style={styles.roleText}>
                    <Text style={styles.roleLabel}>{role.label}</Text>
                    <Text style={styles.roleDescription}>
                      {role.description}
                    </Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        <Text style={styles.footer}>
          Temporary preview only. No backend session is created.
        </Text>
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
  subtitle: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  group: {
    marginTop: spacing.xl,
  },
  groupTitle: {
    color: colors.textMuted,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  roleCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.sm,
    padding: spacing.lg,
  },
  roleCardPressed: {
    backgroundColor: colors.overlay,
  },
  roleText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  roleLabel: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  roleDescription: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  chevron: {
    color: colors.brand,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 26,
  },
  footer: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
});
