import { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ChevronDownIcon } from '../../../shared/components/Icons/ChevronDownIcon';
import { Sheet } from '../../../shared/components/Sheet/Sheet';
import { LocationMapBackdrop } from './LocationMapBackdrop';
import {
  colors,
  fonts,
  fontSize,
  layout,
  lineHeight,
  radius,
} from '../../../shared/theme';

export type AddressPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSelectAddress?: (address: string) => void;
  title?: string;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

export function AddressPickerSheet({
  visible,
  onClose,
  onSelectAddress,
  title = 'Select address',
}: AddressPickerSheetProps) {
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<'state' | 'city' | null>(
    null
  );

  useEffect(() => {
    if (!visible) return;
    setSearch('');
    setSelectedState(null);
    setSelectedCity(null);
    setSelectedAddress(null);
    setOpenDropdown(null);
  }, [title, visible]);

  const states = ['Lagos', 'Abuja', 'Port Harcourt', 'Kano'];
  const cities = selectedState
    ? selectedState === 'Lagos'
      ? ['Lekki', 'Victoria Island', 'Ikeja', 'Surulere']
      : selectedState === 'Abuja'
        ? ['Garki', 'Wuse II', 'Maitama', 'Asokoro']
        : ['City 1', 'City 2', 'City 3']
    : [];

  const handleStateSelect = (state: string) => {
    setSelectedState(state);
    setSelectedCity(null);
    setOpenDropdown(null);
  };

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    setOpenDropdown(null);
  };

  const closeSheet = () => {
    setOpenDropdown(null);
    onClose();
  };

  const handleSelectAddress = () => {
    if (!selectedAddress) return;
    onSelectAddress?.(selectedAddress);
    closeSheet();
  };

  return (
    <>
      {visible ? <LocationMapBackdrop mode="address" onPositionChange={setSelectedAddress} /> : null}
      <Sheet
        visible={visible}
        onClose={closeSheet}
        title={title}
        backdropTouchThrough
        dismissable={false}
        maxHeightRatio={0.45}
      >
      <TextInput
        accessibilityLabel="Search address"
        autoCapitalize="words"
        autoComplete="off"
        onChangeText={setSearch}
        placeholder="Search address"
        placeholderTextColor={DESIGN.mutedText}
        returnKeyType="done"
        selectionColor={colors.brand}
        style={styles.searchInput}
        testID="address-picker-search"
        value={search}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>State</Text>
        <Pressable
          accessibilityLabel="Select state"
          accessibilityRole="button"
          accessibilityState={{ expanded: openDropdown === 'state' }}
          onPress={() =>
            setOpenDropdown((current) =>
              current === 'state' ? null : 'state'
            )
          }
          style={[
            styles.dropdown,
            openDropdown === 'state' && styles.dropdownOpen,
          ]}
          testID="address-picker-state"
        >
          <Text style={styles.dropdownText}>
            {selectedState ?? 'Select state'}
          </Text>
          <View
            style={openDropdown === 'state' ? styles.chevronOpen : undefined}
          >
            <ChevronDownIcon color={DESIGN.text} height={6} width={10} />
          </View>
        </Pressable>
        {openDropdown === 'state' ? (
          <View style={styles.optionList} testID="address-picker-state-options">
            {states.map((state) => (
              <Pressable
                accessibilityRole="button"
                key={state}
                onPress={() => handleStateSelect(state)}
                style={[
                  styles.optionRow,
                  selectedState === state && styles.optionRowSelected,
                ]}
              >
                <Text style={styles.optionText}>{state}</Text>
                {selectedState === state ? (
                  <Text style={styles.optionCheck}>✓</Text>
                ) : null}
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>City</Text>
        <Pressable
          accessibilityLabel="Select city"
          accessibilityRole="button"
          accessibilityState={{ expanded: openDropdown === 'city' }}
          disabled={!selectedState}
          onPress={() =>
            setOpenDropdown((current) => (current === 'city' ? null : 'city'))
          }
          style={[
            styles.dropdown,
            !selectedState && styles.dropdownDisabled,
            openDropdown === 'city' && styles.dropdownOpen,
          ]}
          testID="address-picker-city"
        >
          <Text
            style={[
              styles.dropdownText,
              !selectedState && styles.dropdownDisabledText,
            ]}
          >
            {selectedCity ?? 'Select city'}
          </Text>
          <View
            style={openDropdown === 'city' ? styles.chevronOpen : undefined}
          >
            <ChevronDownIcon color={DESIGN.text} height={6} width={10} />
          </View>
        </Pressable>
        {openDropdown === 'city' && selectedState ? (
          <View style={styles.optionList} testID="address-picker-city-options">
            {cities.map((city) => (
              <Pressable
                accessibilityRole="button"
                key={city}
                onPress={() => handleCitySelect(city)}
                style={[
                  styles.optionRow,
                  selectedCity === city && styles.optionRowSelected,
                ]}
              >
                <Text style={styles.optionText}>{city}</Text>
                {selectedCity === city ? (
                  <Text style={styles.optionCheck}>✓</Text>
                ) : null}
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address</Text>
        <TextInput
          accessibilityLabel="Enter address"
          autoCapitalize="words"
          autoComplete="off"
          onChangeText={setSelectedAddress}
          placeholder="Enter address"
          placeholderTextColor={DESIGN.mutedText}
          returnKeyType="done"
          selectionColor={colors.brand}
          style={styles.input}
          testID="address-picker-address"
          value={selectedAddress ?? ''}
        />
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityLabel="Done"
          accessibilityRole="button"
          disabled={!selectedAddress}
          onPress={handleSelectAddress}
          style={[styles.doneButton, !selectedAddress && styles.doneButtonDisabled]}
          testID="address-picker-done"
        >
          <Text style={[styles.doneText, !selectedAddress && styles.doneTextDisabled]}>
            Done
          </Text>
        </Pressable>
      </View>
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 16,
    minHeight: layout.inputMinHeight,
    paddingHorizontal: 12,
    paddingVertical: 16,
    width: '100%',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 8,
    textAlign: 'left',
  },
  dropdown: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: layout.inputMinHeight,
    paddingHorizontal: 12,
    paddingVertical: 16,
    width: '100%',
  },
  dropdownDisabled: {
    borderColor: '#E6E0D6',
  },
  dropdownOpen: {
    borderColor: colors.brand,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  dropdownText: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  dropdownDisabledText: {
    color: '#A9A9A9',
  },
  optionList: {
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    marginTop: 8,
    overflow: 'hidden',
  },
  optionRow: {
    alignItems: 'center',
    borderBottomColor: '#F0EBE3',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  optionRowSelected: {
    backgroundColor: colors.brandTint,
  },
  optionText: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  optionCheck: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    minHeight: layout.inputMinHeight,
    paddingHorizontal: 12,
    paddingVertical: 16,
    width: '100%',
  },
  actions: {
    marginTop: 16,
  },
  doneButton: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: radius.sm,
    minHeight: 47,
    justifyContent: 'center',
    width: '100%',
  },
  doneButtonDisabled: {
    opacity: 0.5,
  },
  doneText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  doneTextDisabled: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
});
