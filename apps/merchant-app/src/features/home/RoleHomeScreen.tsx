import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useSession } from '../../auth/SessionProvider';
import {
  getRoleDefinition,
  getSectionsForRole,
} from '../../roles/permissions';
import { RoleBadge } from '../../shared/components/RoleBadge/RoleBadge';
import { Screen } from '../../shared/components/Screen/Screen';
import { colors, fonts, radius, spacing } from '../../shared/theme';
import type { RoleStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RoleStackParamList, 'Home'>;

export function RoleHomeScreen({ navigation }: Props) {
  const { role, session, signOut } = useSession();

  if (!role) return null;

  const definition = getRoleDefinition(role);
  const sections = getSectionsForRole(role);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>XENDBOX</Text>
            <Text style={styles.title}>{definition.label}</Text>
            <Text style={styles.subtitle}>{definition.description}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={signOut}
            style={({ pressed }) => [
              styles.changeRoleButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.changeRoleLabel}>Change role</Text>
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <RoleBadge role={role} />
          <Text style={styles.userLabel}>
            {session?.user.firstName} {session?.user.lastName}
          </Text>
        </View>

        <Text style={styles.sectionHeading}>Workspace</Text>

        {sections.map((section) => (
          <Pressable
            key={section.key}
            accessibilityRole="button"
            accessibilityLabel={`Open ${section.title}`}
            onPress={() => navigation.navigate(section.key)}
            style={({ pressed }) => [
              styles.sectionCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.sectionText}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionDescription}>
                {section.description}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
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
  topRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    paddingRight: spacing.md,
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
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  changeRoleButton: {
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  changeRoleLabel: {
    color: colors.textMuted,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: spacing.lg,
  },
  userLabel: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 13,
    marginLeft: spacing.sm,
  },
  sectionHeading: {
    color: colors.textMuted,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
    marginTop: spacing.xl,
    textTransform: 'uppercase',
  },
  sectionCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.sm,
    padding: spacing.lg,
  },
  sectionText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  sectionDescription: {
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
  pressed: {
    opacity: 0.65,
  },
});
