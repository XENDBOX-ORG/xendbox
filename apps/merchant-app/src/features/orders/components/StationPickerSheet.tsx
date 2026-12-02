import { useState } from 'react';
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

export type StationPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSelectStation?: (station: string) => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

const STATIONS = [
  { label: 'Lagos | Luxx wash', address: 'Lekki ajaota, Shop 414, lala plaza' },
  { label: 'Abuja | Mallam Umar super store', address: 'Kubwa chikakore, Shop B10, central market' },
  { label: 'Abuja | Ngozi’s provisions', address: 'Central business district, Shop 414, lala plaza' },
];

export function StationPickerSheet({
  visible,
  onClose,
  onSelectStation,
}: StationPickerSheetProps) {
  const [search, setSearch] = useState('');
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  const filteredStations = STATIONS.filter((s) =>
    s.label.toLowerCase().includes(search.toLowerCase()) ||
    s.address.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (station: string) => {
    setSelectedStation(station);
  };

  const handleConfirm = () => {
    if (!selectedStation) return;
    onSelectStation?.(selectedStation);
    onClose();
  };

  return (
    <>
    {visible ? <LocationMapBackdrop mode="station" onStationSelect={handleSelect} /> : null}
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Select a pickup station"
      backdropTouchThrough
      dismissable={false}
      maxHeightRatio={0.45}
    >
      <TextInput
        accessibilityLabel="Search stations"
        autoCapitalize="words"
        autoComplete="off"
        onChangeText={setSearch}
        placeholder="Search stations name or location"
        placeholderTextColor={DESIGN.mutedText}
        returnKeyType="done"
        selectionColor={colors.brand}
        style={styles.searchInput}
        testID="station-picker-search"
        value={search}
      />

      {filteredStations.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No stations found</Text>
        </View>
      ) : (
        <View style={styles.stationsList}>
          {filteredStations.map((station) => (
            <Pressable
              key={station.label}
              accessibilityLabel={station.label}
              accessibilityRole="button"
              onPress={() => handleSelect(station.label)}
              style={[
                styles.stationRow,
                selectedStation === station.label && styles.stationRowSelected,
              ]}
              testID={`station-${station.label.replace(/\s+/g, '-')}`}
            >
              <Text style={styles.stationLabel}>{station.label}</Text>
              <Text style={styles.stationAddress}>{station.address}</Text>
              {selectedStation === station.label && (
                <Pressable
                  accessibilityLabel="Done"
                  accessibilityRole="button"
                  onPress={handleConfirm}
                  style={styles.doneBadge}
                  testID="station-picker-done"
                >
                  <Text style={styles.doneText}>Done</Text>
                </Pressable>
              )}
            </Pressable>
          ))}
        </View>
      )}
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
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  stationsList: {
    gap: 8,
  },
  stationRow: {
    alignItems: 'center',
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    width: '100%',
  },
  stationRowSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brandTint,
  },
  stationLabel: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  stationAddress: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginTop: 2,
  },
  doneBadge: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: 6,
    height: 24,
    justifyContent: 'center',
    minWidth: 40,
    paddingHorizontal: 8,
  },
  doneText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  },
});
