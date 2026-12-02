import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Sheet } from '../../../shared/components/Sheet/Sheet';
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
} from '../../../shared/theme';

export type DeliveryOptionsSheetProps = {
  visible: boolean;
  onClose: () => void;
  onScheduleDelivery?: () => void;
  onSaveIncomplete?: () => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
} as const;

export function DeliveryOptionsSheet({
  visible,
  onClose,
  onScheduleDelivery,
  onSaveIncomplete,
}: DeliveryOptionsSheetProps) {
  return (
    <Sheet visible={visible} onClose={onClose} title="Menu">
      <Pressable
        accessibilityLabel="Schedule delivery"
        accessibilityRole="button"
        onPress={() => {
          onScheduleDelivery?.();
          onClose();
        }}
        style={styles.optionRow}
        testID="delivery-options-schedule"
      >
        <Text style={styles.optionLabel}>Schedule delivery</Text>
      </Pressable>

      <Pressable
        accessibilityLabel="Save to Incomplete deliveries"
        accessibilityRole="button"
        onPress={() => {
          onSaveIncomplete?.();
          onClose();
        }}
        style={styles.optionRow}
        testID="delivery-options-save-incomplete"
      >
        <Text style={styles.optionLabel}>Save to Incomplete deliveries</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  optionRow: {
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E0D6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    width: '100%',
  },
  optionLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
});
