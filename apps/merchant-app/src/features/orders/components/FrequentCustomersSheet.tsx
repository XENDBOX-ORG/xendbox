import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Sheet } from '../../../shared/components/Sheet/Sheet';
import {
  colors,
  fonts,
  fontSize,
  layout,
  lineHeight,
  radius,
} from '../../../shared/theme';
import {
  useFrequentCustomersStore,
  type FrequentCustomer,
} from '../data/frequentCustomersStore';

export type { FrequentCustomer } from '../data/frequentCustomersStore';

export type FrequentCustomersSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSelectCustomer?: (customer: FrequentCustomer) => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

export function FrequentCustomersSheet({
  visible,
  onClose,
  onSelectCustomer,
}: FrequentCustomersSheetProps) {
  const customers = useFrequentCustomersStore((state) => state.customers);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] =
    useState<FrequentCustomer | null>(null);

  useEffect(() => {
    if (!visible) return;
    setSearch('');
    setSelectedCustomer(null);
  }, [visible]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers
      .filter(
        (customer) =>
          !query ||
          customer.name.toLowerCase().includes(query) ||
          customer.phone.toLowerCase().includes(query) ||
          customer.address.toLowerCase().includes(query)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, search]);

  const groups = useMemo(() => {
    const grouped = new Map<string, FrequentCustomer[]>();

    filteredCustomers.forEach((customer) => {
      const letter = customer.name.charAt(0).toUpperCase() || '#';
      const group = grouped.get(letter) ?? [];
      group.push(customer);
      grouped.set(letter, group);
    });

    return Array.from(grouped.entries());
  }, [filteredCustomers]);

  const handleSelect = (customer: FrequentCustomer) => {
    setSelectedCustomer(customer);
  };

  const handleConfirm = () => {
    if (!selectedCustomer) return;
    onSelectCustomer?.(selectedCustomer);
    onClose();
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Frequent customers">
      <TextInput
        accessibilityLabel="Search customers"
        autoCapitalize="words"
        autoComplete="off"
        onChangeText={setSearch}
        placeholder="Search customers name, phone or address"
        placeholderTextColor={DESIGN.mutedText}
        returnKeyType="done"
        selectionColor={colors.brand}
        style={styles.searchInput}
        testID="frequent-customers-search"
        value={search}
      />

      {groups.length === 0 ? (
        <View style={styles.emptyState} testID="frequent-customers-empty">
          <Text style={styles.emptyTitle}>No frequent customers yet</Text>
          <Text style={styles.emptyText}>
            Add a recipient on Pickup details and select “Save as frequent
            customer” to see them here.
          </Text>
        </View>
      ) : (
        groups.map(([letter, group]) => (
          <View key={letter} style={styles.group}>
            <Text style={styles.groupLabel}>{letter}</Text>
            {group.map((customer) => {
              const selected = selectedCustomer?.id === customer.id;

              return (
                <Pressable
                  key={customer.id}
                  accessibilityLabel={customer.name}
                  accessibilityRole="button"
                  onPress={() => handleSelect(customer)}
                  style={[
                    styles.customerRow,
                    selected && styles.customerRowSelected,
                  ]}
                  testID={`frequent-customer-${customer.id}`}
                >
                  <View style={styles.initial}>
                    <Text style={styles.initialText}>
                      {customer.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.customerInfo}>
                    <Text style={styles.customerName}>{customer.name}</Text>
                    <Text style={styles.customerPhone}>{customer.phone}</Text>
                    {customer.address ? (
                      <Text numberOfLines={2} style={styles.customerAddress}>
                        {customer.address}
                      </Text>
                    ) : null}
                  </View>
                  {selected ? (
                    <Pressable
                      accessibilityLabel="Use customer"
                      accessibilityRole="button"
                      onPress={handleConfirm}
                      style={styles.doneBadge}
                      testID="frequent-customers-done"
                    >
                      <Text style={styles.doneText}>Done</Text>
                    </Pressable>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))
      )}
    </Sheet>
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
  group: {
    gap: 8,
    marginBottom: 16,
  },
  groupLabel: {
    color: colors.textMuted,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    textAlign: 'left',
  },
  customerRow: {
    alignItems: 'center',
    borderColor: DESIGN.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 12,
    width: '100%',
  },
  customerRowSelected: {
    backgroundColor: colors.brandTint,
    borderColor: colors.brand,
  },
  initial: {
    alignItems: 'center',
    backgroundColor: colors.brandTint,
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    minWidth: 24,
    width: 24,
  },
  initialText: {
    color: colors.brand,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  },
  customerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  customerName: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  customerPhone: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginTop: 2,
  },
  customerAddress: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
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
  emptyState: {
    alignItems: 'center',
    borderColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: radius.sm,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  emptyTitle: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'center',
  },
  emptyText: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    textAlign: 'center',
  },
});
