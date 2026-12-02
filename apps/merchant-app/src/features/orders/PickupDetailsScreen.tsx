import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import { CheckboxIcon } from '../../shared/components/Icons/CheckboxIcon';
import { NigeriaFlagIcon } from '../../shared/components/Icons/NigeriaFlagIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import { Stepper } from '../../shared/components/Stepper/Stepper';
import { AddressPickerSheet } from './components/AddressPickerSheet';
import { DeliveryOptionsSheet } from './components/DeliveryOptionsSheet';
import { FrequentCustomersSheet } from './components/FrequentCustomersSheet';
import { StationPickerSheet } from './components/StationPickerSheet';
import { useFrequentCustomersStore, type FrequentCustomer } from './data/frequentCustomersStore';
import { ORDER_STEPS } from './orderSteps';
import type { RoleStackParamList } from '../../navigation/types';
import {
  colors,
  fonts,
  fontSize,
  layout,
  lineHeight,
  radius,
} from '../../shared/theme';

export type PickupDetailsScreenProps = {
  mode?: 'home' | 'station';
  onBack?: () => void;
  onContinue?: () => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
  contentWidth: layout.contentWidth,
  inputMinHeight: layout.inputMinHeight,
} as const;

export type PickupMode = 'home' | 'station';
export type VehicleType = 'car' | 'bike' | 'van';

const VEHICLE_TYPES: readonly VehicleType[] = ['car', 'bike', 'van'];

const VEHICLE_LABELS: Record<VehicleType, string> = {
  car: 'Car',
  bike: 'Bike',
  van: 'Van',
};

function toLocalPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('234') ? digits.slice(3) : digits;
}

function toInternationalPhone(phone: string) {
  const local = toLocalPhone(phone);
  return local ? `+234 ${local}` : '';
}

export function PickupDetailsScreen({
  mode = 'home',
  onBack,
  onContinue,
}: PickupDetailsScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const route = useRoute<RouteProp<RoleStackParamList, 'PickupDetails'>>();
  const [pickupMode, setPickupMode] = useState<PickupMode>(
    route.params?.mode ?? mode
  );
  const [vehicleType, setVehicleType] = useState<VehicleType>('car');

  // Sheet visibility state
  const [addressPickerVisible, setAddressPickerVisible] = useState(false);
  const [addressPickerTarget, setAddressPickerTarget] = useState<'pickup' | 'dropoff'>('pickup');
  const [stationPickerVisible, setStationPickerVisible] = useState(false);
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [pickupStation, setPickupStation] = useState('');
  const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
  const [frequentCustomersVisible, setFrequentCustomersVisible] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [saveAsFrequent, setSaveAsFrequent] = useState(false);
  const [saveHint, setSaveHint] = useState<string | null>(null);
  const saveCustomer = useFrequentCustomersStore((state) => state.saveCustomer);

  const isHome = pickupMode === 'home';

  const togglePickupMode = (next: PickupMode) => {
    setPickupMode(next);
  };

  const toggleVehicle = (type: VehicleType) => {
    setVehicleType(type);
  };

  const handleAddressSelect = (address: string) => {
    if (addressPickerTarget === 'pickup') setPickupAddress(address);
    else setDropoffAddress(address);
    setAddressPickerVisible(false);
  };

  const handleStationSelect = (station: string) => {
    setPickupStation(station);
    setStationPickerVisible(false);
  };

  const handleCustomerSelect = (customer: FrequentCustomer) => {
    setRecipientName(customer.name);
    setRecipientPhone(toLocalPhone(customer.phone));

    if (customer.address) {
      if (isHome) setDropoffAddress(customer.address);
      else setPickupStation(customer.address);
    }

    setSaveHint(null);
    setFrequentCustomersVisible(false);
  };

  const toggleSaveAsFrequent = () => {
    setSaveAsFrequent((current) => !current);
    setSaveHint(null);
  };

  const handleContinue = () => {
    if (saveAsFrequent) {
      if (!recipientName.trim() || !recipientPhone.trim()) {
        setSaveHint(
          'Add a recipient name and phone number to save this customer.'
        );
        return;
      }

      saveCustomer({
        name: recipientName,
        phone: toInternationalPhone(recipientPhone),
        address: isHome ? dropoffAddress : pickupStation,
      });
    }

    onContinue?.();
    navigation.navigate('PriceBid');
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
            testID="pickup-details-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>
            {isHome ? 'Pickup & Dropoff details' : 'Station Pickup & Dropoff Details'}
          </Text>
        </View>

        <View style={styles.content}>
          <Stepper
            currentStep={2}
            steps={ORDER_STEPS}
            testID="pickup-details-stepper"
          />

          {/* Delivery mode segmented control */}
          <View style={styles.modeSegment}>
            <Pressable
              accessibilityLabel="Home delivery"
              accessibilityRole="button"
              accessibilityState={{ checked: isHome }}
              onPress={() => togglePickupMode('home')}
              style={[
                styles.modeOption,
                isHome && styles.modeOptionActive,
              ]}
              testID="pickup-mode-home"
            >
              <Text style={[styles.modeLabel, isHome && styles.modeLabelActive]}>
                Home delivery
              </Text>
              <Text style={[styles.modeSubtext, isHome && styles.modeSubtextActive]}>
                Send to recipient home address
              </Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Pickup station"
              accessibilityRole="button"
              accessibilityState={{ checked: !isHome }}
              onPress={() => togglePickupMode('station')}
              style={[
                styles.modeOption,
                !isHome && styles.modeOptionActive,
              ]}
              testID="pickup-mode-station"
            >
              <Text style={[styles.modeLabel, !isHome && styles.modeLabelActive]}>
                Pickup station
              </Text>
              <Text style={[styles.modeSubtext, !isHome && styles.modeSubtextActive]}>
                Send to a pickup station close recipient
              </Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityLabel="Select from frequent customers"
            accessibilityRole="button"
            onPress={() => setFrequentCustomersVisible(true)}
            style={({ pressed }) => [
              styles.frequentLink,
              pressed && styles.pressed,
            ]}
            testID="pickup-select-frequent-customer"
          >
            <Text style={styles.frequentLinkLabel}>
              Select from frequent customers
            </Text>
            <Text style={styles.frequentLinkChevron}>›</Text>
          </Pressable>

          {/* Recipient Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Recipient Name</Text>
            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="Recipient Name"
                autoCapitalize="words"
                autoComplete="name"
                onChangeText={setRecipientName}
                placeholder="Enter name"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={styles.input}
                testID="pickup-recipient-name"
                textContentType="name"
                value={recipientName}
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
                onChangeText={setRecipientPhone}
                placeholder="810 508"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={[styles.input, styles.phoneInput]}
                testID="pickup-phone"
                textContentType="telephoneNumber"
                value={recipientPhone}
              />
            </View>
          </View>

          {/* Vehicle type */}
          <View style={styles.field}>
            <Text style={styles.label}>Select Vehicle type</Text>
            <View style={styles.vehicleRow}>
              {VEHICLE_TYPES.map((type) => (
                <Pressable
                  key={type}
                  accessibilityLabel={VEHICLE_LABELS[type]}
                  accessibilityRole="button"
                  accessibilityState={{ checked: vehicleType === type }}
                  onPress={() => toggleVehicle(type)}
                  style={[
                    styles.vehicleOption,
                    vehicleType === type && styles.vehicleOptionSelected,
                  ]}
                  testID={`pickup-vehicle-${type}`}
                >
                  <Text style={[styles.vehicleLabel, vehicleType === type && styles.vehicleLabelSelected]}>
                    {VEHICLE_LABELS[type]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Pickup Location */}
          <View style={styles.field}>
            <Text style={styles.label}>
              {isHome ? 'Pickup Location' : 'Pickup Station'}
            </Text>
            <Pressable
              accessibilityLabel={
                isHome ? 'Pickup location' : 'Select pickup station'
              }
              accessibilityRole="button"
              onPress={isHome ? () => { setAddressPickerTarget('pickup'); setAddressPickerVisible(true); } : () => setStationPickerVisible(true)}
              style={styles.locationContainer}
              testID={isHome ? 'pickup-location' : 'pickup-station'}
            >
              <Text style={styles.locationPlaceholder}>
                {isHome
                  ? pickupAddress || 'Enter/search pickup location'
                  : pickupStation || 'Search or select pickup station'}
              </Text>
              <ChevronDownIcon color={DESIGN.text} height={6} width={10} />
            </Pressable>
          </View>

          {/* Dropoff Location (home only) */}
          {isHome && (
            <View style={styles.field}>
              <Text style={styles.label}>Dropoff Location</Text>
              <Pressable
                accessibilityLabel="Dropoff location"
                accessibilityRole="button"
                onPress={() => { setAddressPickerTarget('dropoff'); setAddressPickerVisible(true); }}
                style={styles.locationContainer}
                testID="pickup-dropoff"
              >
                <Text style={styles.locationPlaceholder}>
                  {dropoffAddress || 'Enter/search dropoff location'}
                </Text>
                <ChevronDownIcon color={DESIGN.text} height={6} width={10} />
              </Pressable>
            </View>
          )}

          {/* Save action */}
          <View style={styles.saveSection}>
            <Pressable
              accessibilityLabel="Save as frequent customer"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: saveAsFrequent }}
              aria-checked={saveAsFrequent}
              hitSlop={8}
              onPress={toggleSaveAsFrequent}
              style={({ pressed }) => [
                styles.saveRow,
                pressed && styles.pressed,
              ]}
              testID="pickup-save-recipient"
            >
              <CheckboxIcon checked={saveAsFrequent} />
              <View style={styles.saveCopy}>
                <Text style={styles.saveLabel}>Save as frequent customer</Text>
                <Text style={styles.saveDescription}>
                  We&apos;ll add this recipient to your frequent customers.
                </Text>
              </View>
            </Pressable>
            {saveHint ? (
              <Text style={styles.saveError} testID="pickup-save-error">
                {saveHint}
              </Text>
            ) : null}
          </View>

          <View style={styles.actions}>
            <HardShadowButton
              label="Continue"
              onPress={handleContinue}
              testID="pickup-continue"
            />
          </View>
        </View>
      </ScrollView>

      {/* Overlay sheets */}
      <AddressPickerSheet
        visible={addressPickerVisible}
        onClose={() => setAddressPickerVisible(false)}
        onSelectAddress={handleAddressSelect}
        title={addressPickerTarget === 'pickup' ? 'Pickup location' : 'Dropoff location'}
      />
      <StationPickerSheet
        visible={stationPickerVisible}
        onClose={() => setStationPickerVisible(false)}
        onSelectStation={handleStationSelect}
      />
      <DeliveryOptionsSheet
        visible={optionsMenuVisible}
        onClose={() => setOptionsMenuVisible(false)}
      />
      <FrequentCustomersSheet
        visible={frequentCustomersVisible}
        onClose={() => setFrequentCustomersVisible(false)}
        onSelectCustomer={handleCustomerSelect}
      />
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
    marginTop: 24,
    maxWidth: DESIGN.contentWidth,
    width: '100%',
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
  modeSegment: {
    flexDirection: 'row',
    marginTop: 4,
  },
  modeOption: {
    alignItems: 'flex-start',
    flex: 1,
    paddingVertical: 10,
  },
  modeOptionActive: {
    backgroundColor: colors.brandTint,
    borderRadius: 8,
  },
  modeLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  modeLabelActive: {
    color: colors.brand,
    fontFamily: fonts.semibold,
  },
  modeSubtext: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    marginTop: 2,
  },
  modeSubtextActive: {
    color: colors.brand,
  },
  frequentLink: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 4,
    marginTop: -8,
  },
  frequentLinkLabel: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  frequentLinkChevron: {
    color: colors.brand,
    fontFamily: fonts.regular,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
    marginTop: -1,
  },
  vehicleRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  vehicleOption: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderColor: DESIGN.border,
    borderWidth: 1,
  },
  vehicleOptionSelected: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  vehicleLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  vehicleLabelSelected: {
    color: colors.white,
  },
  locationContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: DESIGN.inputMinHeight,
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
  locationPlaceholder: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  saveSection: {
    gap: 6,
    marginTop: 8,
  },
  saveRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
  },
  saveCopy: {
    flex: 1,
    gap: 2,
  },
  saveLabel: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  saveDescription: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  },
  saveError: {
    color: colors.danger,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    marginLeft: 30,
  },
  actions: {
    gap: 12,
    marginTop: 32,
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
