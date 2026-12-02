import { useState } from 'react';
import {
  ActivityIndicator,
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

export type SearchingForRiderScreenProps = {
  onBack?: () => void;
  onCancel?: () => void;
  onChangePrice?: () => void;
  onAccept?: () => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

export function SearchingForRiderScreen({
  onBack,
  onCancel,
  onChangePrice,
  onAccept,
}: SearchingForRiderScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const [searching, setSearching] = useState(true);
  const [offer, setOffer] = useState(4500);

  const handleCancel = () => {
    onCancel?.();
  };

  const handleChangePrice = () => {
    onChangePrice?.();
  };

  const handleAccept = () => {
    navigation.navigate('RiderOffers');
    onAccept?.();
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
            testID="searching-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>Searching for riders</Text>
        </View>

        <View style={styles.content}>
          {searching ? (
            <>
              <ActivityIndicator
                color={colors.brand}
                size="large"
                style={styles.activityIndicator}
              />
              <Text style={styles.searchingText}>
                Searching for riders nearby...
              </Text>
              <View style={styles.offerCard}>
                <Text style={styles.offerLabel}>Your offer</Text>
                <Text style={styles.offerValue}>₦{offer.toLocaleString()}</Text>
                <Pressable
                  accessibilityLabel="Change price"
                  accessibilityRole="button"
                  onPress={handleChangePrice}
                  style={styles.changePriceButton}
                  testID="searching-change-price"
                >
                  <Text style={styles.changePriceText}>Change price</Text>
                </Pressable>
              </View>
              <View style={styles.addressRow}>
                <Text style={styles.addressLabel}>Pickup</Text>
                <Text style={styles.addressValue}>
                  12 Herbert Macaulay, Yaba
                </Text>
              </View>
              <View style={styles.addressRow}>
                <Text style={styles.addressLabel}>Drop-off</Text>
                <Text style={styles.addressValue}>
                  1B Ajaota, Lekki
                </Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.offerCard}>
                <Text style={styles.offerLabel}>Rider found</Text>
                <Text style={styles.offerValue}>₦{offer.toLocaleString()}</Text>
                <View style={styles.actions}>
                  <Pressable
                    accessibilityLabel="Decline"
                    accessibilityRole="button"
                    onPress={handleCancel}
                    style={styles.declineButton}
                    testID="searching-decline"
                  >
                    <Text style={styles.declineText}>Decline</Text>
                  </Pressable>
                  <HardShadowButton
                    label="Accept"
                    onPress={handleAccept}
                    testID="searching-accept"
                  />
                </View>
              </View>
            </>
          )}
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
  activityIndicator: {
    marginVertical: 40,
  },
  searchingText: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
    marginBottom: 16,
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
    marginBottom: 8,
    textAlign: 'left',
  },
  offerValue: {
    color: DESIGN.text,
    fontFamily: fonts.bold,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
    marginBottom: 16,
  },
  changePriceButton: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  changePriceText: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  addressLabel: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  addressValue: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  declineButton: {
    alignItems: 'center',
    borderColor: colors.danger,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 47,
    paddingHorizontal: 20,
    width: '48%',
  },
  declineText: {
    color: colors.danger,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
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
    width: '52%',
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
