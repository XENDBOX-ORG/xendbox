import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import type { RoleStackParamList } from '../../navigation/types';
import { Screen } from '../../shared/components/Screen/Screen';
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
  radius,
} from '../../shared/theme';

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
} as const;

export type OrderSuccessScreenProps = {
  onBack?: () => void;
  onTrackDelivery?: () => void;
};

export function OrderSuccessScreen({
  onBack,
  onTrackDelivery,
}: OrderSuccessScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={12}
            onPress={onBack ?? (() => navigation.goBack())}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            testID="order-success-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={colors.ink} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>Order created</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Text style={styles.successIconText}>✓</Text>
            </View>
            <Text style={styles.successTitle}>Order created</Text>
            <Text style={styles.orderNumber}>Order #XB-20483</Text>
            <Text style={styles.eta}>
              Estimated time of arrival: 13:30
            </Text>
            <View style={styles.driverRow}>
              <Text style={styles.driverLabel}>Vehicle: Car</Text>
            </View>
            <View style={styles.driverRow}>
              <Text style={styles.driverLabel}>Alex Nwosu</Text>
              <Text style={styles.driverId}>Driver ID: 2222</Text>
            </View>
            <View style={styles.pickupCodeRow}>
              <Text style={styles.pickupCodeLabel}>Pickup code: 7294</Text>
            </View>
            <Text style={styles.pickupCodeNote}>
              This code has been sent to recipient
            </Text>
          </View>

          <View style={styles.actions}>
            <HardShadowButton
              label="Track delivery"
              onPress={onTrackDelivery}
              testID="order-success-track"
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

type HardShadowButtonProps = {
  label: string;
  onPress?: () => void;
  testID?: string;
};

function HardShadowButton({
  label,
  onPress,
  testID,
}: HardShadowButtonProps) {
  return (
    <View style={styles.buttonShadowWrap}>
      <View style={styles.buttonShadow} />
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          styles.buttonPrimary,
          pressed && styles.buttonPressed,
        ]}
        testID={testID}
      >
        <Text style={styles.buttonLabel}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 23.3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 23,
  },
  backButton: {
    alignItems: 'flex-start',
    height: 15.7295,
    justifyContent: 'center',
    width: 15.7295,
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
    marginLeft: 12,
  },
  content: {
    gap: 20,
    maxWidth: 343,
    width: '100%',
  },
  successCard: {
    alignItems: 'center',
    padding: 24,
    width: '100%',
  },
  successIcon: {
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: 75,
    height: 150,
    justifyContent: 'center',
    marginBottom: 20,
    width: 150,
  },
  successIconText: {
    fontSize: 60,
  },
  successTitle: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: fontSize.heading,
    lineHeight: lineHeight.heading,
    marginBottom: 8,
  },
  orderNumber: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 4,
  },
  eta: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 16,
  },
  driverRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  driverLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  driverId: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  pickupCodeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  pickupCodeLabel: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  pickupCodeNote: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginTop: 16,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
    marginTop: 24,
    alignItems: 'flex-start',
  },
  buttonShadowWrap: {
    position: 'relative',
  },
  buttonShadow: {
    backgroundColor: DESIGN.text,
    borderRadius: 8,
    height: '100%',
    left: 4,
    position: 'absolute',
    top: 4,
    width: '100%',
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 47,
    paddingHorizontal: 10,
    paddingVertical: 14,
    width: '100%',
  },
  buttonPrimary: {
    backgroundColor: colors.brand,
  },
  buttonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  buttonLabel: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
});
