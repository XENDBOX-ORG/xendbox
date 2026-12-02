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
import { NigeriaFlagIcon } from '../../shared/components/Icons/NigeriaFlagIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import { Stepper } from '../../shared/components/Stepper/Stepper';
import { ORDER_STEPS } from './orderSteps';
import {
  colors,
  fonts,
  fontSize,
  layout,
  lineHeight,
  radius,
} from '../../shared/theme';
import type { RoleStackParamList } from '../../navigation/types';

export type CreateOrderScreenProps = {
  accountType?: 'individual' | 'merchant';
  onBack?: () => void;
  onContinue?: (values: CreateOrderValues) => void;
};

export type CreateOrderValues = {
  senderName: string;
  phone: string;
  itemName: string;
  itemValue: string;
  insure: boolean;
  fragile: boolean;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
  contentWidth: layout.contentWidth,
  inputMinHeight: layout.inputMinHeight,
} as const;

const DEFAULT_VALUES: CreateOrderValues = {
  senderName: '',
  phone: '',
  itemName: '',
  itemValue: '',
  insure: false,
  fragile: false,
};

// Role-based prefill matching Figma frames 7228:18779 / 7239:24992
const ROLE_PREFS: Record<string, Partial<CreateOrderValues>> = {
  individual: {
    senderName: 'Tunde Adeyemi',
    phone: '703 564 6829',
  },
  merchant: {
    senderName: 'Minat Collections',
    phone: '913 498 6622',
  },
};

export function CreateOrderScreen({
  accountType = 'individual',
  onBack,
  onContinue,
}: CreateOrderScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const prefill = ROLE_PREFS[accountType] ?? {};
  const [values, setValues] = useState<CreateOrderValues>({
    ...DEFAULT_VALUES,
    senderName: prefill.senderName ?? '',
    phone: prefill.phone ?? '',
  });

  const updateField = (field: keyof CreateOrderValues, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const toggleInsure = (value: 'yes' | 'no') => {
    updateField('insure', value === 'yes');
  };

  const toggleFragile = () => {
    updateField('fragile', !values.fragile);
  };

  const handleContinue = () => {
    onContinue?.({ ...values });
    navigation.navigate('PickupDetails', { mode: 'home' });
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
            testID="create-order-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>Create order</Text>
        </View>

        <View style={styles.content}>
          <Stepper
            currentStep={1}
            steps={ORDER_STEPS}
            testID="create-order-stepper"
          />

          {/* Sender Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Sender Name</Text>
            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="Sender Name"
                autoCapitalize="words"
                autoComplete="name"
                onChangeText={(value) => updateField('senderName', value)}
                placeholder="Tunde Adeyemi"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={styles.input}
                testID="create-order-sender-name"
                textContentType="name"
                value={values.senderName}
              />
            </View>
          </View>

          {/* Phone Number */}
          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.phoneContainer}>
              <View style={styles.countryCode}>
                <NigeriaFlagIcon height={12} width={16} />
                <Text style={styles.countryCodeText}>+234</Text>
                <View style={styles.countryChevron}>
                  <ChevronDownIcon
                    color={DESIGN.text}
                    height={4.56569}
                    width={8.37712}
                  />
                </View>
              </View>
              <TextInput
                accessibilityLabel="Phone number"
                autoComplete="tel"
                keyboardType="phone-pad"
                onChangeText={(value) => updateField('phone', value)}
                placeholder="703 564 6829"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={[styles.input, styles.phoneInput]}
                testID="create-order-phone"
                textContentType="telephoneNumber"
                value={values.phone}
              />
            </View>
          </View>

          {/* Item Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Item Name</Text>
            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="Item Name"
                autoCapitalize="words"
                autoComplete="off"
                onChangeText={(value) => updateField('itemName', value)}
                placeholder="Eg. Iphone 17 pro"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={styles.input}
                testID="create-order-item-name"
                value={values.itemName}
              />
            </View>
          </View>

          {/* Item Value (canonical) */}
          <View style={styles.field}>
            <Text style={styles.label}>Item Value</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencyPrefix}>₦</Text>
              <TextInput
                accessibilityLabel="Item Value"
                autoComplete="off"
                keyboardType="numeric"
                onChangeText={(value) => updateField('itemValue', value)}
                placeholder="0"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={[styles.input, styles.itemValueInput]}
                testID="create-order-item-value"
                value={values.itemValue}
              />
            </View>
          </View>

          {/* Insurance */}
          <View style={styles.field}>
            <Text style={styles.label}>Do you want to insure this Parcel?</Text>
            <View style={styles.insureRow}>
              <Pressable
                accessibilityLabel="Insure Yes"
                accessibilityRole="radio"
                accessibilityState={{ checked: values.insure }}
                onPress={() => toggleInsure('yes')}
                style={[
                  styles.radioButton,
                  values.insure && styles.radioButtonSelected,
                ]}
                testID="create-order-insure-yes"
              >
                {values.insure ? (
                  <View style={styles.radioDot} />
                ) : null}
                <Text style={styles.radioLabel}>Yes</Text>
              </Pressable>
              <Pressable
                accessibilityLabel="Insure No"
                accessibilityRole="radio"
                accessibilityState={{ checked: !values.insure }}
                onPress={() => toggleInsure('no')}
                style={[
                  styles.radioButton,
                  !values.insure && styles.radioButtonSelected,
                ]}
                testID="create-order-insure-no"
              >
                {!values.insure ? (
                  <View style={styles.radioDot} />
                ) : null}
                <Text style={styles.radioLabel}>No</Text>
              </Pressable>
            </View>
            {values.insure && (
              <Text style={styles.insureNote}>+10% charge applies</Text>
            )}
          </View>

          {/* Fragile Package */}
          <View style={styles.field}>
            <Pressable
              accessibilityLabel="Fragile Package"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: values.fragile }}
              hitSlop={8}
              onPress={toggleFragile}
              style={styles.fragileRow}
              testID="create-order-fragile"
            >
              <View style={styles.checkboxContainer}>
                {values.fragile ? (
                  <View style={styles.checkboxChecked} />
                ) : (
                  <View style={styles.checkboxUnchecked} />
                )}
              </View>
              <Text style={styles.fragileLabel}>Fragile Package</Text>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <HardShadowButton
              label="Continue"
              onPress={handleContinue}
              testID="create-order-continue"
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
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 23,
  },
  content: {
    gap: 20,
    marginTop: 24,
    maxWidth: 343,
    width: '100%',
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
  field: {
    gap: 8,
  },
  label: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: DESIGN.inputMinHeight,
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
  phoneContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: DESIGN.inputMinHeight,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
  countryCode: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  countryCodeText: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'center',
  },
  countryChevron: {
    width: 8.37712,
  },
  input: {
    color: DESIGN.text,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    margin: 0,
    padding: 0,
  },
  phoneInput: {
    marginLeft: 16,
  },
  itemValueInput: {
    marginLeft: 4,
  },
  currencyPrefix: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginRight: 4,
  },
  insureRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 16,
    marginTop: 4,
  },
  radioButton: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.brand,
  },
  radioDot: {
    backgroundColor: colors.brand,
    borderRadius: 4,
    height: 8,
    width: 8,
    marginRight: 6,
  },
  radioLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  insureNote: {
    color: colors.brand,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    textAlign: 'left',
    marginTop: 4,
  },
  fragileRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  checkboxContainer: {
    alignItems: 'center',
    borderColor: DESIGN.border,
    borderRadius: 3.5,
    borderWidth: 1,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  checkboxChecked: {
    backgroundColor: colors.brand,
    borderRadius: 3.5,
    height: 12,
    width: 12,
  },
  checkboxUnchecked: {
    backgroundColor: colors.white,
    borderRadius: 3.5,
    height: 12,
    width: 12,
  },
  fragileLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginLeft: 8,
  },
  actions: {
    gap: 12,
    marginTop: 32,
    alignItems: 'flex-start',
  },  buttonShadowWrap: {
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
