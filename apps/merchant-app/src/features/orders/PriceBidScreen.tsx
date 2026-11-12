import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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

export type PriceBidScreenProps = {
  onBack?: () => void;
  onSubmit?: (offer: number) => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

const STARTING_OFFER = 4500;
const STEP = 100;
const MIN_OFFER = 1000;

export function PriceBidScreen({
  onBack,
  onSubmit,
}: PriceBidScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const [offer, setOffer] = useState(STARTING_OFFER);

  const handleIncrease = () => {
    setOffer((prev) => prev + STEP);
  };

  const handleDecrease = () => {
    setOffer((prev) => Math.max(MIN_OFFER, prev - STEP));
  };

  const handleSubmit = () => {
    navigation.navigate('SearchingForRider');
    onSubmit?.(offer);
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
            testID="price-bid-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>Offer your price</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            From ₦4,500 (Recommended)
          </Text>

          <View style={styles.offerCard}>
            <Text style={styles.offerLabel}>Your offer</Text>
            <View style={styles.offerControls}>
              <Pressable
                accessibilityLabel="Decrease price"
                accessibilityRole="button"
                disabled={offer <= MIN_OFFER}
                onPress={handleDecrease}
                style={[
                  styles.controlButton,
                  offer <= MIN_OFFER && styles.controlButtonDisabled,
                ]}
                testID="price-bid-decrease"
              >
                <Text style={styles.controlButtonText}>−</Text>
              </Pressable>

              <Text style={styles.offerValue}>₦{offer.toLocaleString()}</Text>

              <Pressable
                accessibilityLabel="Increase price"
                accessibilityRole="button"
                onPress={handleIncrease}
                style={styles.controlButton}
                testID="price-bid-increase"
              >
                <Text style={styles.controlButtonText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.actions}>
            <HardShadowButton
              label="Find a courier"
              onPress={handleSubmit}
              testID="price-bid-submit"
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
  sectionTitle: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
    marginTop: 4,
  },
  offerCard: {
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 20,
    width: '100%',
  },
  offerLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 16,
    textAlign: 'left',
  },
  offerControls: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  controlButtonDisabled: {
    borderColor: '#D9D3C8',
    opacity: 0.5,
  },
  controlButtonText: {
    color: DESIGN.text,
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  offerValue: {
    color: DESIGN.text,
    fontFamily: fonts.bold,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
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
