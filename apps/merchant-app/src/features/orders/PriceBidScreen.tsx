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
import { KebabIcon } from "../../shared/components/Icons/KebabIcon";
import { Screen } from "../../shared/components/Screen/Screen";
import { DeliveryOptionsSheet } from "./components/DeliveryOptionsSheet";
import type { RoleStackParamList } from "../../navigation/types";
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
} from "../../shared/theme";

export type PriceBidScreenProps = {
  onBack?: () => void;
  onSubmit?: (offer: number) => void;
};

const RECOMMENDED_OFFER = 4500;

export function PriceBidScreen({
  onBack,
  onSubmit,
}: PriceBidScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RoleStackParamList>>();

  const [offer, setOffer] = useState(
    RECOMMENDED_OFFER.toLocaleString("en-NG"),
  );

  const [menuVisible, setMenuVisible] = useState(false);

  const numericOffer = Number(offer.replace(/,/g, ""));

  const handleOfferChange = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, "");

    if (!numericValue) {
      setOffer("");
      return;
    }

    setOffer(Number(numericValue).toLocaleString("en-NG"));
  };

  const handleSubmit = () => {
    if (!numericOffer || numericOffer <= 0) {
      return;
    }

    onSubmit?.(numericOffer);
    navigation.navigate("SearchingForRider", { offer: numericOffer });
  };

  return (
    <Screen
      edges={["top", "left", "right", "bottom"]}
      style={styles.screen}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onBack ?? (() => navigation.goBack())}
          style={styles.backButton}
          testID="price-bid-back"
        >
          <View style={styles.backIconRotated}>
            <ChevronDownIcon color={colors.text} />
          </View>
        </Pressable>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => setMenuVisible(true)}
          style={styles.menuButton}
          testID="price-bid-menu"
        >
          <KebabIcon color={colors.text} />
        </Pressable>
      </View>

      {/* Main content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.heading}>
            <Text style={styles.title}>Offer your price</Text>

            <Text style={styles.recommendedText}>
              From ₦4,500(Recommended)
            </Text>
          </View>

          {/* Editable price */}
          <View style={styles.priceContainer}>
            <Text style={styles.currencySymbol}>₦</Text>

            <TextInput
              accessibilityLabel="Your delivery price"
              keyboardType="number-pad"
              onChangeText={handleOfferChange}
              placeholder="4,500"
              placeholderTextColor={colors.textMuted}
              selectTextOnFocus
              selectionColor={colors.brand}
              style={styles.priceInput}
              testID="price-bid-input"
              value={offer}
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom action */}
      <View style={styles.bottomContainer}>
        <View style={styles.buttonShadowWrap}>
          <View style={styles.buttonShadow} />

          <Pressable
            accessibilityLabel="Find a courier"
            accessibilityRole="button"
            disabled={!numericOffer || numericOffer <= 0}
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.buttonPressed,
              (!numericOffer || numericOffer <= 0) &&
                styles.submitButtonDisabled,
            ]}
            testID="price-bid-submit"
          >
            <Text style={styles.submitButtonText}>
              Find a courier
            </Text>
          </Pressable>
        </View>
      </View>

      <DeliveryOptionsSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
    flex: 1,
  },

  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 23,
  },

  backButton: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 24,
  },

  backIconRotated: {
    transform: [{ rotate: "90deg" }],
  },

  menuButton: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 24,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
  },

  content: {
    width: "100%",
  },

  heading: {
    gap: 2,
  },

  title: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.heading,
    lineHeight: lineHeight.heading,
  },

  recommendedText: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },

  priceContainer: {
    alignItems: "center",
    borderBottomColor: "#D0D0D0",
    borderBottomWidth: 1,
    flexDirection: "row",
    marginTop: 26,
    minHeight: 66,
    paddingBottom: 10,
    paddingHorizontal: 8,
  },

  currencySymbol: {
    color: "#777777",
    fontFamily: fonts.bold,
    fontSize: 43,
    lineHeight: 52,
    textDecorationLine: "line-through",
  },

  priceInput: {
    color: colors.text,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 43,
    lineHeight: 52,
    includeFontPadding: false,
    padding: 0,
    marginLeft: 3,
  },

  bottomContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 56,
  },

  buttonShadowWrap: {
    position: "relative",
    width: "100%",
  },

  buttonShadow: {
    backgroundColor: colors.text,
    borderRadius: 8,
    height: "100%",
    left: 4,
    position: "absolute",
    top: 4,
    width: "100%",
  },

  submitButton: {
    alignItems: "center",
    backgroundColor: colors.brand,
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 47,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: "100%",
  },

  submitButtonText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },

  buttonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },

  submitButtonDisabled: {
    opacity: 0.5,
  },
});
