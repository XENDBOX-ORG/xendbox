import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  type ImageSourcePropType,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useSession } from '../../auth/SessionProvider';
import type { AccountRole } from '../../roles/types';
import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import { PartnerIcon } from '../../shared/components/Icons/PartnerIcon';
import { ProfileIcon } from '../../shared/components/Icons/ProfileIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import { colors, fonts } from '../../shared/theme';
import type { AccountType } from './AccountCreationScreen';
import userTypeLogo from '../../../assets/user-type-logo.png';

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.8)',
  border: 'rgba(0, 0, 0, 0.2)',
  divider: 'rgba(0, 0, 0, 0.08)',
  optionPressed: 'rgba(255, 106, 0, 0.06)',
  contentWidth: 343,
  logoSize: 200,
  logoRadius: 10,
  topSpace: 156,
  compactTopSpace: 96,
  logoGap: 48,
  headingGap: 32,
  cardGap: 16,
} as const;

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

type UserTypeCategoryKey = 'individual-merchant' | 'rider' | 'partner';

type UserTypeOption = {
  role: AccountRole;
  label: string;
  description: string;
};

type UserTypeCategory = {
  key: UserTypeCategoryKey;
  title: string;
  description: string;
  icon: 'profile' | 'partner';
  iconGap: number;
  options: readonly UserTypeOption[];
};

const USER_TYPE_CATEGORIES: readonly UserTypeCategory[] = [
  {
    key: 'individual-merchant',
    title: 'Individual/Merchant',
    description:
      'For individuals, merchants, friends, and anyone who needs to get something across town in minutes.',
    icon: 'profile',
    iconGap: 8,
    options: [
      {
        role: 'CONSUMER',
        label: 'Individual',
        description: 'Send and track personal deliveries.',
      },
      {
        role: 'MERCHANT_OWNER',
        label: 'Merchant',
        description: 'Create deliveries for your business.',
      },
    ],
  },
  {
    key: 'rider',
    title: 'Rider',
    description:
      'For independent riders and fleet riders who want to earn by delivering parcels on their own schedule.',
    icon: 'profile',
    iconGap: 8,
    options: [
      {
        role: 'RIDER_INDEPENDENT',
        label: 'Independent rider',
        description: 'Accept jobs, deliver, and withdraw earnings.',
      },
      {
        role: 'RIDER_COMPANY',
        label: 'Company rider',
        description: 'Deliver for a logistics company.',
      },
    ],
  },
  {
    key: 'partner',
    title: 'Partner',
    description:
      'For shop owners and agents who want to earn by receiving parcels and handing them to recipients.',
    icon: 'partner',
    iconGap: 10,
    options: [
      {
        role: 'LOGISTICS_OWNER',
        label: 'Logistics company',
        description: 'Manage a fleet and dispatch riders.',
      },
      {
        role: 'STATION_OWNER',
        label: 'Pickup station',
        description: 'Receive and release parcels at a station.',
      },
    ],
  },
];

const LOGO_SOURCE: ImageSourcePropType =
  typeof userTypeLogo === 'string' ? { uri: userTypeLogo } : userTypeLogo;

export type UserTypeScreenProps = {
  /** Opens the account creation flow for Individual or Merchant accounts. */
  onCreateAccount?: (accountType: AccountType) => void;
  /** Internal QA hook: long-press the logo to preview every role. */
  onPreviewRoles?: () => void;
  /** Used by Storybook to render an expanded state without interaction. */
  initialExpandedKey?: UserTypeCategoryKey;
};

export function UserTypeScreen({
  onCreateAccount,
  onPreviewRoles,
  initialExpandedKey,
}: UserTypeScreenProps) {
  const { signInAs } = useSession();
  const { height } = useWindowDimensions();
  const [expandedKey, setExpandedKey] = useState<UserTypeCategoryKey | null>(
    initialExpandedKey ?? null,
  );

  const topSpace =
    height < 700 ? DESIGN.compactTopSpace : DESIGN.topSpace;

  const toggleCategory = (key: UserTypeCategoryKey) => {
    setExpandedKey((current) => (current === key ? null : key));
  };

  const selectRole = (role: AccountRole) => {
    if (role === 'CONSUMER' && onCreateAccount) {
      onCreateAccount('individual');
      return;
    }

    if (role === 'MERCHANT_OWNER' && onCreateAccount) {
      onCreateAccount('merchant');
      return;
    }

    signInAs(role);
  };

  return (
    <Screen edges={['left', 'right', 'bottom']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topSpace },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityHint={
            onPreviewRoles
              ? 'Long press to preview internal roles'
              : undefined
          }
          accessibilityLabel="Xendbox"
          accessibilityRole="button"
          disabled={!onPreviewRoles}
          onLongPress={onPreviewRoles}
          style={styles.logoButton}
        >
          <Image
            accessible={false}
            resizeMode="cover"
            source={LOGO_SOURCE}
            style={styles.logo}
          />
        </Pressable>

        <View style={styles.content}>
          <View style={styles.heading}>
            <Text style={styles.title}>Who are you?</Text>
            <Text style={styles.subtitle}>
              You can change the mode later on your “profile”
            </Text>
          </View>

          <View style={styles.cards}>
            {USER_TYPE_CATEGORIES.map((category) => (
              <UserTypeCard
                key={category.key}
                category={category}
                expanded={expandedKey === category.key}
                onSelectRole={selectRole}
                onToggle={() => toggleCategory(category.key)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

type UserTypeCardProps = {
  category: UserTypeCategory;
  expanded: boolean;
  onSelectRole: (role: AccountRole) => void;
  onToggle: () => void;
};

function UserTypeCard({
  category,
  expanded,
  onSelectRole,
  onToggle,
}: UserTypeCardProps) {
  const rotation = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  useEffect(() => {
    const animation = Animated.timing(rotation, {
      toValue: expanded ? 1 : 0,
      duration: 180,
      useNativeDriver: USE_NATIVE_DRIVER,
    });

    animation.start();

    return () => animation.stop();
  }, [expanded, rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '0deg'],
  });

  const Icon = category.icon === 'partner' ? PartnerIcon : ProfileIcon;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityHint={
          expanded ? 'Double tap to collapse' : 'Double tap to expand'
        }
        accessibilityLabel={category.title}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.cardHeader,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.cardTitle}>{category.title}</Text>

        <View style={styles.cardRow}>
          <View
            style={[styles.cardRowContent, { gap: category.iconGap }]}
          >
            <View style={styles.iconSlot}>
              <Icon />
            </View>
            <Text style={styles.cardDescription}>
              {category.description}
            </Text>
          </View>

          <View style={styles.chevronSlot}>
            <Animated.View style={{ transform: [{ rotate }] }}>
              <ChevronDownIcon color={DESIGN.text} />
            </Animated.View>
          </View>
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.options}>
          {category.options.map((option, index) => (
            <Pressable
              key={option.role}
              accessibilityLabel={`Continue as ${option.label}`}
              accessibilityRole="button"
              onPress={() => onSelectRole(option.role)}
              style={({ pressed }) => [
                styles.option,
                index > 0 && styles.optionDivider,
                pressed && styles.optionPressed,
              ]}
            >
              <View style={styles.optionText}>
                <Text style={styles.optionLabel}>{option.label}</Text>
                <Text style={styles.optionDescription}>
                  {option.description}
                </Text>
              </View>

              <View style={styles.optionChevron}>
                <ChevronDownIcon
                  color={colors.brand}
                  height={6}
                  width={10}
                />
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  logoButton: {
    alignSelf: 'center',
    borderRadius: DESIGN.logoRadius,
    height: DESIGN.logoSize,
    overflow: 'hidden',
    width: DESIGN.logoSize,
  },
  logo: {
    borderRadius: DESIGN.logoRadius,
    height: DESIGN.logoSize,
    width: DESIGN.logoSize,
  },
  content: {
    alignSelf: 'center',
    marginTop: DESIGN.logoGap,
    maxWidth: DESIGN.contentWidth,
    width: '100%',
  },
  heading: {
    alignItems: 'flex-start',
  },
  title: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: 24,
    lineHeight: 29,
  },
  subtitle: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 17,
  },
  cards: {
    gap: DESIGN.cardGap,
    marginTop: DESIGN.headingGap,
  },
  card: {
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  cardTitle: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 19,
  },
  cardRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    minHeight: 45,
  },
  cardRowContent: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginRight: 8,
  },
  iconSlot: {
    alignItems: 'center',
    height: 26,
    justifyContent: 'center',
    width: 24,
  },
  cardDescription: {
    color: DESIGN.mutedText,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 15,
    maxWidth: 249,
  },
  chevronSlot: {
    alignItems: 'center',
    height: 15,
    justifyContent: 'center',
    marginRight: -3.5,
    width: 15,
  },
  pressed: {
    opacity: 0.65,
  },
  options: {
    borderTopColor: DESIGN.divider,
    borderTopWidth: 1,
    paddingBottom: 9,
    paddingTop: 2,
  },
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  optionDivider: {
    borderTopColor: DESIGN.divider,
    borderTopWidth: 1,
  },
  optionPressed: {
    backgroundColor: DESIGN.optionPressed,
  },
  optionText: {
    flex: 1,
    paddingRight: 12,
  },
  optionLabel: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 18,
  },
  optionDescription: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 15,
    marginTop: 2,
  },
  optionChevron: {
    transform: [{ rotate: '-90deg' }],
  },
});
