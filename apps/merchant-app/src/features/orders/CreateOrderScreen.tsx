import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ChevronDownIcon } from "../../shared/components/Icons/ChevronDownIcon";
import { NigeriaFlagIcon } from "../../shared/components/Icons/NigeriaFlagIcon";
import { FormHeader } from "../../shared/components/FormHeader/FormHeader";
import { Screen } from "../../shared/components/Screen/Screen";
import { Stepper } from "../../shared/components/Stepper/Stepper";
import { DeliveryOptionsSheet } from "./components/DeliveryOptionsSheet";
import { ORDER_STEPS } from "./orderSteps";
import type { RoleStackParamList } from "../../navigation/types";
import {
  colors,
  fonts,
  fontSize,
  layout,
  lineHeight,
} from "../../shared/theme";

export type CreateOrderScreenProps = {
  accountType?: "individual" | "merchant";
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
  text: "#000000",
  mutedText: "rgba(0, 0, 0, 0.45)",
  border: "rgba(0, 0, 0, 0.35)",
  contentWidth: layout.contentWidth,
  inputMinHeight: layout.inputMinHeight,
} as const;

const ROLE_PREFS: Record<
  "individual" | "merchant",
  Partial<CreateOrderValues>
> = {
  individual: {
    senderName: "Tunde Adeyemi",
    phone: "703 564 6829",
  },
  merchant: {
    senderName: "Minat Collections",
    phone: "913 498 6622",
  },
};

export function CreateOrderScreen({
  accountType = "individual",
  onBack,
  onContinue,
}: CreateOrderScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RoleStackParamList>>();

  const prefill = ROLE_PREFS[accountType];

  const [menuVisible, setMenuVisible] = useState(false);

  const [values, setValues] = useState<CreateOrderValues>({
    senderName: prefill.senderName ?? "",
    phone: prefill.phone ?? "",
    itemName: "",
    itemValue: "",
    insure: true,
    fragile: false,
  });

  const updateField = (
    field: keyof CreateOrderValues,
    value: string | boolean,
  ) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const toggleInsure = (value: boolean) => {
    setValues((current) => ({
      ...current,
      insure: value,
      itemValue: value ? current.itemValue : "",
    }));
  };

  const toggleFragile = () => {
    updateField("fragile", !values.fragile);
  };

  const handleContinue = () => {
    onContinue?.({ ...values });
    navigation.navigate("PickupDetails", { mode: "home" });
  };

  return (
    <Screen edges={["top", "left", "right", "bottom"]} style={styles.screen}>
      <FormHeader
        title="Create order"
        onBack={onBack ?? (() => navigation.goBack())}
        backTestID="create-order-back"
        onMenu={() => setMenuVisible(true)}
        menuTestID="create-order-menu"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Stepper
            currentStep={1}
            steps={ORDER_STEPS}
            testID="create-order-stepper"
          />

          <Text style={styles.screenTitle}>Create order</Text>

          {/* Sender name */}
          <View style={styles.field}>
            <Text style={styles.label}>Sender Name</Text>

            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="Sender Name"
                autoCapitalize="words"
                autoComplete="name"
                onChangeText={(value) => updateField("senderName", value)}
                placeholder="Enter sender name"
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

          {/* Phone number */}
          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>

            <View style={styles.phoneContainer}>
              <View style={styles.countryCode}>
                <NigeriaFlagIcon height={12} width={16} />

                <Text style={styles.countryCodeText}>+234</Text>

                <ChevronDownIcon
                  color={DESIGN.text}
                  height={4.56569}
                  width={8.37712}
                />
              </View>

              <TextInput
                accessibilityLabel="Phone number"
                autoComplete="tel"
                keyboardType="phone-pad"
                onChangeText={(value) => updateField("phone", value)}
                placeholder="703 564 6829"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="next"
                selectionColor={colors.brand}
                style={[styles.input, styles.phoneInput]}
                testID="create-order-phone"
                textContentType="telephoneNumber"
                value={values.phone}
              />

              <Text style={styles.contactIcon}>▣</Text>
            </View>
          </View>

          {/* Item name */}
          <View style={styles.field}>
            <Text style={styles.label}>Item Name</Text>

            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="Item Name"
                autoCapitalize="words"
                autoComplete="off"
                onChangeText={(value) => updateField("itemName", value)}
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

          {/* Insurance */}
          <View style={styles.field}>
            <Text style={styles.label}>
              Do you want to insure this Parcel?
            </Text>

            <View style={styles.insureRow}>
              <Pressable
                accessibilityLabel="Insure Yes"
                accessibilityRole="radio"
                accessibilityState={{ checked: values.insure }}
                onPress={() => toggleInsure(true)}
                style={[
                  styles.radioButton,
                  values.insure && styles.radioButtonSelected,
                ]}
                testID="create-order-insure-yes"
              >
                <Text style={styles.radioLabel}>Yes</Text>

                <View
                  style={[
                    styles.radioCircle,
                    values.insure && styles.radioCircleSelected,
                  ]}
                >
                  {values.insure ? <View style={styles.radioDot} /> : null}
                </View>
              </Pressable>

              <Pressable
                accessibilityLabel="Insure No"
                accessibilityRole="radio"
                accessibilityState={{ checked: !values.insure }}
                onPress={() => toggleInsure(false)}
                style={[
                  styles.radioButton,
                  !values.insure && styles.radioButtonSelected,
                ]}
                testID="create-order-insure-no"
              >
                <Text style={styles.radioLabel}>No</Text>

                <View
                  style={[
                    styles.radioCircle,
                    !values.insure && styles.radioCircleSelected,
                  ]}
                >
                  {!values.insure ? <View style={styles.radioDot} /> : null}
                </View>
              </Pressable>
            </View>

            {values.insure && (
              <>
                <Text style={styles.insureNote}>+10% charge applies</Text>

                <View style={styles.inputContainer}>
                  <Text style={styles.currencyPrefix}>₦</Text>

                  <TextInput
                    accessibilityLabel="Insured item value"
                    autoComplete="off"
                    keyboardType="numeric"
                    onChangeText={(value) =>
                      updateField("itemValue", value)
                    }
                    placeholder="0"
                    placeholderTextColor={DESIGN.mutedText}
                    selectionColor={colors.brand}
                    style={[styles.input, styles.itemValueInput]}
                    testID="create-order-item-value"
                    value={values.itemValue}
                  />
                </View>
              </>
            )}
          </View>

          {/* Fragile package */}
          <View style={styles.fragileSection}>
            <Pressable
              accessibilityLabel="Fragile Package"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: values.fragile }}
              hitSlop={8}
              onPress={toggleFragile}
              style={styles.fragileRow}
              testID="create-order-fragile"
            >
              <Text style={styles.fragileWarning}>⚠️</Text>

              <Text style={styles.fragileLabel}>Fragile Package</Text>

              <View
                style={[
                  styles.checkboxContainer,
                  values.fragile && styles.checkboxContainerSelected,
                ]}
              >
                {values.fragile ? (
                  <View style={styles.checkboxChecked} />
                ) : null}
              </View>
            </Pressable>
          </View>

          {/* Continue */}
          <View style={styles.actions}>
            <HardShadowButton
              label="Continue"
              onPress={handleContinue}
              testID="create-order-continue"
            />
          </View>
        </View>
      </ScrollView>

      <DeliveryOptionsSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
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
    alignItems: "center",
    flexGrow: 1,
    paddingBottom: 32,
    paddingHorizontal: 16,
  },

  content: {
    gap: 12,
    marginTop: 16,
    maxWidth: DESIGN.contentWidth,
    width: "100%",
  },

  screenTitle: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
    marginBottom: 2,
  },

  field: {
    gap: 5,
  },

  label: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },

  inputContainer: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: "100%",
  },

  phoneContainer: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: "100%",
  },

  countryCode: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },

  countryCodeText: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },

  input: {
    color: DESIGN.text,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    margin: 0,
    padding: 0,
  },

  phoneInput: {
    marginLeft: 10,
  },

  contactIcon: {
    color: DESIGN.text,
    fontSize: 17,
    marginLeft: 6,
  },

  itemValueInput: {
    marginLeft: 2,
  },

  currencyPrefix: {
    color: colors.brand,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },

  insureRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 2,
  },

  radioButton: {
    alignItems: "center",
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: 34,
    minWidth: 100,
    paddingHorizontal: 12,
  },

  radioButtonSelected: {
    borderColor: colors.brand,
  },

  radioLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },

  radioCircle: {
    alignItems: "center",
    borderColor: DESIGN.border,
    borderRadius: 10,
    borderWidth: 1,
    height: 15,
    justifyContent: "center",
    width: 15,
  },

  radioCircleSelected: {
    borderColor: colors.brand,
  },

  radioDot: {
    backgroundColor: colors.brand,
    borderRadius: 5,
    height: 8,
    width: 8,
  },

  insureNote: {
    color: colors.brand,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    marginTop: 2,
  },

  fragileSection: {
    marginTop: 0,
  },

  fragileRow: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
  },

  fragileWarning: {
    fontSize: 13,
    marginRight: 4,
  },

  fragileLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginRight: 6,
  },

  checkboxContainer: {
    alignItems: "center",
    borderColor: DESIGN.text,
    borderRadius: 3,
    borderWidth: 1,
    height: 15,
    justifyContent: "center",
    width: 15,
  },

  checkboxContainerSelected: {
    borderColor: colors.brand,
  },

  checkboxChecked: {
    backgroundColor: colors.brand,
    borderRadius: 2,
    height: 9,
    width: 9,
  },

  actions: {
    marginTop: 52,
    width: "100%",
  },

  buttonShadowWrap: {
    position: "relative",
    width: "100%",
  },

  buttonShadow: {
    backgroundColor: DESIGN.text,
    borderRadius: 8,
    height: "100%",
    left: 3,
    position: "absolute",
    top: 3,
    width: "100%",
  },

  button: {
    alignItems: "center",
    backgroundColor: colors.brand,
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 47,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: "100%",
  },

  buttonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },

  buttonLabel: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
});
