import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import type { RoleStackParamList } from '../../navigation/types';
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
  radius,
} from '../../shared/theme';

export type OrderSummaryScreenProps = {
  onBack?: () => void;
  onApplyDiscount?: () => void;
  onPay?: () => void;
  onFundWallet?: () => void;
  insufficientBalance?: boolean;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

export function OrderSummaryScreen({
  onBack,
  onApplyDiscount,
  onPay,
  onFundWallet,
  insufficientBalance = false,
}: OrderSummaryScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const [discountCode, setDiscountCode] = useState('');
  const [paying, setPaying] = useState(false);

  const handleApplyDiscount = () => {
    onApplyDiscount?.();
  };

  const handlePay = () => {
    if (insufficientBalance) {
      onFundWallet?.();
      return;
    }
    setPaying(true);
    navigation.navigate('OrderSuccess');
    onPay?.();
  };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={12}
            onPress={onBack ?? (() => navigation.goBack())}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            testID="order-summary-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>Order summary</Text>
        </View>

        <View style={styles.content}>
          {/* Payment method */}
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Pay with Xendbox wallet</Text>
            <Text style={styles.walletBalance}>₦0</Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>
              Debit/Credit card
            </Text>
            <Text style={styles.paymentSubtitle}>
              Pay securely via Monnify
            </Text>
          </View>

          {/* Discount */}
          <View style={styles.discountRow}>
            <TextInput
              accessibilityLabel="Enter discount code"
              autoCapitalize="characters"
              autoComplete="off"
              onChangeText={setDiscountCode}
              placeholder="Enter discount code"
              placeholderTextColor={DESIGN.mutedText}
              returnKeyType="done"
              style={styles.discountInput}
              testID="order-summary-discount"
              value={discountCode}
            />
            <Pressable
              accessibilityLabel="Apply"
              accessibilityRole="button"
              onPress={handleApplyDiscount}
              style={styles.applyButton}
              testID="order-summary-apply"
            >
              <Text style={styles.applyText}>Apply</Text>
            </Pressable>
          </View>

          {/* Cost breakdown */}
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Delivery fee</Text>
            <Text style={styles.breakdownValue}>₦4,700</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Discount</Text>
            <Text style={styles.breakdownValue}>₦0</Text>
          </View>
          <View style={styles.breakdownRowTotal}>
            <Text style={styles.breakdownLabelTotal}>Total</Text>
            <Text style={styles.breakdownValueTotal}>₦4,700</Text>
          </View>

          {/* Pickup code notice */}
          <View style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>
              A pickup code will be generated
            </Text>
            <Text style={styles.noticeBody}>
              Recipient will use this code to collect parcel from the station
            </Text>
          </View>

          {/* Insufficient balance error */}
          {insufficientBalance && (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>Insufficient wallet balance!</Text>
              <Pressable
                accessibilityLabel="Fund your wallet"
                accessibilityRole="button"
                onPress={onFundWallet}
                style={styles.fundWalletButton}
                testID="order-summary-fund-wallet"
              >
                <Text style={styles.fundWalletText}>Fund your wallet</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.actions}>
            <HardShadowButton
              label={`Pay ₦4,700`}
              loading={paying}
              onPress={handlePay}
              testID="order-summary-pay"
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

type HardShadowButtonProps = {
  label: string;
  loading?: boolean;
  onPress?: () => void;
  testID?: string;
};

function HardShadowButton({
  label,
  loading = false,
  onPress,
  testID,
}: HardShadowButtonProps) {
  return (
    <View style={styles.buttonShadowWrap}>
      <View style={styles.buttonShadow} />
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        disabled={loading}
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
    gap: 16,
    maxWidth: 343,
    width: '100%',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E0D6',
    width: '100%',
  },
  paymentLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  paymentSubtitle: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginTop: 2,
  },
  walletBalance: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  discountRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  discountInput: {
    flex: 1,
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    minHeight: 49,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  applyButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.brand,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 49,
    paddingHorizontal: 16,
    width: 80,
  },
  applyText: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E0D6',
    width: '100%',
  },
  breakdownLabel: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  breakdownValue: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  breakdownRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0,
    width: '100%',
  },
  breakdownLabelTotal: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  breakdownValueTotal: {
    color: DESIGN.text,
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  noticeCard: {
    backgroundColor: colors.brandTint,
    borderRadius: radius.lg,
    padding: 16,
    width: '100%',
  },
  noticeTitle: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 4,
  },
  noticeBody: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },
  errorCard: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.lg,
    padding: 16,
    width: '100%',
  },
  errorText: {
    color: colors.danger,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 8,
  },
  fundWalletButton: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderRadius: radius.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 47,
    paddingHorizontal: 16,
    width: '100%',
  },
  fundWalletText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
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
