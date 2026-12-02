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
import { Stepper } from '../../shared/components/Stepper/Stepper';
import type { RoleStackParamList } from '../../navigation/types';
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
  radius,
} from '../../shared/theme';
import { ORDER_STEPS } from './orderSteps';

type PaymentMethod = 'wallet' | 'card';

export type OrderSummaryScreenProps = {
  onBack?: () => void;
  onPay?: (method: PaymentMethod, total: number) => void;
  onFundWallet?: () => void;
  deliveryFee?: number;
  walletBalance?: number;
};

const formatNaira = (amount: number) =>
  `₦${amount.toLocaleString('en-NG')}`;

export function OrderSummaryScreen({
  onBack,
  onPay,
  onFundWallet,
  deliveryFee = 4700,
  walletBalance = 0,
}: OrderSummaryScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RoleStackParamList>>();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('card');

  const [discountCode, setDiscountCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [discountMessage, setDiscountMessage] = useState('');
  const [showWalletError, setShowWalletError] = useState(true);

  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false);

  const total = Math.max(0, deliveryFee - discount);

  const walletInsufficient =
    paymentMethod === 'wallet' && walletBalance < total;

  const handlePaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setShowWalletError(true);
  };

  const handleApplyDiscount = () => {
    const code = discountCode.trim().toUpperCase();

    if (!code) {
      setDiscountMessage('Enter a discount code first.');
      return;
    }

    // Replace this demo validation with your discount API.
    setIsApplyingDiscount(true);
    setDiscountMessage('');

    setTimeout(() => {
      setIsApplyingDiscount(false);
      setDiscount(0);
      setDiscountMessage('This discount code is not valid.');
    }, 400);
  };

  const handlePay = () => {
    if (walletInsufficient) {
      setShowWalletError(true);
      return;
    }

    onPay?.(paymentMethod, total);

    navigation.navigate('OrderSuccess');
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={handleBack}
          style={styles.backButton}
          testID="order-summary-back"
        >
          <View style={styles.backIconRotated}>
            <ChevronDownIcon color={colors.ink} />
          </View>
        </Pressable>

        <Text style={styles.headerTitle}>Order summary</Text>

        <View style={styles.menuDots}>
          <Text style={styles.menuDotsText}>⋮</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Stepper
          currentStep={ORDER_STEPS.length}
          steps={ORDER_STEPS}
          style={styles.stepper}
          testID="order-summary-stepper"
        />

        {walletInsufficient && showWalletError ? (
          <View style={styles.errorBanner}>
            <View style={styles.errorContent}>
              <Text style={styles.errorTitle}>
                Insufficient wallet balance!
              </Text>

              <Pressable
                accessibilityRole="link"
                onPress={onFundWallet}
                testID="order-summary-fund-wallet"
              >
                <Text style={styles.fundWalletText}>
                  Fund your wallet
                </Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityLabel="Dismiss warning"
              accessibilityRole="button"
              onPress={() => setShowWalletError(false)}
              style={styles.dismissButton}
            >
              <Text style={styles.dismissText}>×</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Order summary</Text>

        {/* Wallet payment */}
        <PaymentOption
          title="Pay with Xendbox wallet"
          subtitle={formatNaira(walletBalance)}
          selected={paymentMethod === 'wallet'}
          onPress={() => handlePaymentMethod('wallet')}
          testID="order-payment-wallet"
        />

        {/* Card payment */}
        <PaymentOption
          title="Debit/Credit card"
          subtitle="Pay securely via Monnify"
          selected={paymentMethod === 'card'}
          onPress={() => handlePaymentMethod('card')}
          cardIcon
          testID="order-payment-card"
        />

        {/* Discount */}
        <View style={styles.discountRow}>
          <TextInput
            accessibilityLabel="Discount code"
            autoCapitalize="characters"
            onChangeText={(value) => {
              setDiscountCode(value);
              setDiscountMessage('');
            }}
            placeholder="Enter discount code"
            placeholderTextColor="#858585"
            style={styles.discountInput}
            value={discountCode}
            testID="order-discount-input"
          />

          <Pressable
            accessibilityRole="button"
            disabled={!discountCode.trim() || isApplyingDiscount}
            onPress={handleApplyDiscount}
            style={[
              styles.applyButton,
              (!discountCode.trim() || isApplyingDiscount) &&
                styles.applyButtonDisabled,
            ]}
            testID="order-discount-apply"
          >
            <Text style={styles.applyText}>
              {isApplyingDiscount ? '...' : 'Apply'}
            </Text>
          </Pressable>
        </View>

        {discountMessage ? (
          <Text style={styles.discountMessage}>
            {discountMessage}
          </Text>
        ) : null}

        {/* Fee breakdown */}
        <View style={styles.feeSection}>
          <Text style={styles.feeSectionTitle}>Delivery fee</Text>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Delivery fee</Text>
            <Text style={styles.feeValue}>
              {formatNaira(deliveryFee)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Discount</Text>
            <Text style={styles.feeValue}>
              {formatNaira(discount)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {formatNaira(total)}
            </Text>
          </View>
        </View>

        {/* Pickup code information */}
        <View style={styles.pickupNotice}>
          <Text style={styles.pickupNoticeTitle}>
            A pickup code will be generated
          </Text>

          <Text style={styles.pickupNoticeDescription}>
            Recipient will use this code to collect parcel from the
            station
          </Text>
        </View>

        {/* Payment CTA */}
        <View style={styles.bottomAction}>
          <View style={styles.buttonShadowWrap}>
            <View style={styles.buttonShadow} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Pay ${formatNaira(total)}`}
              disabled={walletInsufficient}
              onPress={handlePay}
              style={({ pressed }) => [
                styles.payButton,
                pressed && styles.payButtonPressed,
                walletInsufficient && styles.payButtonDisabled,
              ]}
              testID="order-summary-pay"
            >
              <Text style={styles.payButtonText}>
                Pay {formatNaira(total)}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

function PaymentOption({
  title,
  subtitle,
  selected,
  onPress,
  cardIcon = false,
  testID,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
  cardIcon?: boolean;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[
        styles.paymentOption,
        selected && styles.paymentOptionSelected,
      ]}
      testID={testID}
    >
      {cardIcon ? (
        <Text style={styles.cardIcon}>▰</Text>
      ) : null}

      <View style={styles.paymentTextContainer}>
        <Text style={styles.paymentTitle}>{title}</Text>
        <Text
          style={[
            styles.paymentSubtitle,
            !cardIcon && styles.walletBalance,
          ]}
        >
          {subtitle}
        </Text>
      </View>

      <View
        style={[
          styles.radioOuter,
          selected && styles.radioOuterSelected,
        ]}
      >
        {selected ? <View style={styles.radioInner} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
    flex: 1,
  },

  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
  },

  backButton: {
    height: 28,
    justifyContent: 'center',
    width: 20,
  },

  backIconRotated: {
    transform: [{ rotate: '90deg' }],
  },

  headerTitle: {
    color: colors.ink,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    opacity: 0,
  },

  menuDots: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    width: 20,
  },

  menuDotsText: {
    color: colors.ink,
    fontSize: 25,
    fontWeight: 'bold',
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 34,
  },

  stepper: {
    alignSelf: 'stretch',
    marginBottom: 24,
    marginHorizontal: 0,
    width: '100%',
  },

  errorBanner: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    minHeight: 65,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  errorContent: {
    flex: 1,
    gap: 4,
  },

  errorTitle: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
  },

  fundWalletText: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
  },

  dismissButton: {
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
    width: 30,
  },

  dismissText: {
    color: colors.ink,
    fontSize: 26,
  },

  sectionTitle: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: fontSize.section,
    lineHeight: lineHeight.section,
    marginBottom: 20,
  },

  paymentOption: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#D4D4D4',
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 8,
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  paymentOptionSelected: {
    borderColor: colors.brand,
  },

  paymentTextContainer: {
    flex: 1,
    gap: 2,
  },

  paymentTitle: {
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
  },

  paymentSubtitle: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
  },

  walletBalance: {
    color: colors.ink,
    fontFamily: fonts.bold,
  },

  cardIcon: {
    color: colors.brand,
    fontSize: 23,
    fontWeight: 'bold',
    marginRight: 10,
  },

  radioOuter: {
    alignItems: 'center',
    borderColor: colors.ink,
    borderRadius: 12,
    borderWidth: 1,
    height: 20,
    justifyContent: 'center',
    marginLeft: 12,
    width: 20,
  },

  radioOuterSelected: {
    borderColor: colors.brand,
  },

  radioInner: {
    backgroundColor: colors.brand,
    borderRadius: 7,
    height: 12,
    width: 12,
  },

  discountRow: {
    flexDirection: 'row',
    height: 42,
    marginTop: 16,
    marginBottom: 8,
  },

  discountInput: {
    borderColor: '#D0D0D0',
    borderBottomLeftRadius: radius.sm,
    borderTopLeftRadius: radius.sm,
    borderWidth: 1,
    color: colors.ink,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    paddingHorizontal: 14,
  },

  applyButton: {
    alignItems: 'center',
    backgroundColor: '#B9BBC2',
    borderBottomRightRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },

  applyButtonDisabled: {
    opacity: 0.85,
  },

  applyText: {
    color: '#777984',
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
  },

  discountMessage: {
    color: colors.danger,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    marginBottom: 6,
  },

  feeSection: {
    marginTop: 2,
  },

  feeSectionTitle: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    marginBottom: 12,
  },

  feeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  feeLabel: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },

  feeValue: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
  },

  divider: {
    backgroundColor: '#E4E4E4',
    height: 1,
    marginTop: 4,
    marginBottom: 8,
  },

  totalRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  totalLabel: {
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
  },

  totalValue: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
  },

  pickupNotice: {
    backgroundColor: '#FFF1E4',
    borderRadius: radius.lg,
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  pickupNoticeTitle: {
    color: colors.brand,
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    marginBottom: 5,
  },

  pickupNoticeDescription: {
    color: '#4E4037',
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.lg,
  },

  bottomAction: {
    marginTop: 28,
  },

  buttonShadowWrap: {
    position: 'relative',
  },

  buttonShadow: {
    backgroundColor: colors.ink,
    borderRadius: radius.sm,
    bottom: -4,
    left: 4,
    position: 'absolute',
    right: -4,
    top: 4,
  },

  payButton: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: radius.sm,
    justifyContent: 'center',
    minHeight: 47,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  payButtonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },

  payButtonDisabled: {
    opacity: 0.55,
  },

  payButtonText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
  },
});
