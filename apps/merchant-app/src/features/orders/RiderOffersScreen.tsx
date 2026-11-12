import { useState, useEffect } from 'react';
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

export type RiderOffer = {
  id: string;
  vehicle: string;
  model: string;
  riderName: string;
  rating: number;
  ratingCount: number;
  price: number;
  eta: string;
  distance: string;
};

export type RiderOffersScreenProps = {
  onBack?: () => void;
  onDecline?: (offerId: string) => void;
  onAccept?: (offerId: string) => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

const OFFERS: readonly RiderOffer[] = [
  {
    id: 'offer-1',
    vehicle: 'Bike',
    model: 'Qlink Xranger 200cc',
    riderName: 'James John',
    rating: 4.5,
    ratingCount: 232,
    price: 4700,
    eta: '14 min',
    distance: '9.8 km',
  },
  {
    id: 'offer-2',
    vehicle: 'Car',
    model: 'Toyota Camry',
    riderName: 'James John',
    rating: 4.5,
    ratingCount: 232,
    price: 5000,
    eta: '12 min',
    distance: '7.2 km',
  },
];

export function RiderOffersScreen({
  onBack,
  onDecline,
  onAccept,
}: RiderOffersScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const [offers, setOffers] = useState<RiderOffer[]>([...OFFERS]);

  useEffect(() => {
    const interval = setInterval(() => {
      setOffers((current) =>
        current.map((offer) => {
          const minutes = parseInt(offer.eta, 10);
          if (minutes > 1) {
            return { ...offer, eta: `${minutes - 1} min` };
          }
          return offer;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDecline = (offerId: string) => {
    setOffers((current) => current.filter((o) => o.id !== offerId));
    onDecline?.(offerId);
  };

  const handleAccept = (offerId: string) => {
    navigation.navigate('OrderSummary');
    onAccept?.(offerId);
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    return [
      ...Array(fullStars).fill('full'),
      ...(hasHalfStar ? ['half'] : []),
      ...Array(5 - fullStars - (hasHalfStar ? 1 : 0)).fill('empty'),
    ];
  };

  if (offers.length === 0) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={12}
              onPress={onBack ?? (() => navigation.goBack())}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
              testID="rider-offers-back"
            >
              <View style={styles.backIconSlot}>
                <View style={styles.backIconRotated}>
                  <ChevronDownIcon color={DESIGN.text} />
                </View>
              </View>
            </Pressable>
            <Text style={styles.title}>Rider offers</Text>
          </View>
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No rider offers available</Text>
          </View>
        </ScrollView>
      </Screen>
    );
  }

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
            testID="rider-offers-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
          <Text style={styles.title}>Rider offers</Text>
        </View>

        <View style={styles.content}>
          {offers.map((offer) => (
            <View key={offer.id} style={styles.offerCard}>
              <View style={styles.offerHeader}>
                <Text style={styles.offerVehicle}>{offer.vehicle}</Text>
                <Text style={styles.offerModel}>{offer.model}</Text>
              </View>
              <View style={styles.offerRider}>
                <Text style={styles.riderName}>{offer.riderName}</Text>
                <View style={styles.ratingRow}>
                  {renderStars(offer.rating).map((type, i) => (
                    <Text
                      key={i}
                      style={[
                        styles.star,
                        type === 'full' && styles.starFilled,
                        type === 'half' && styles.starHalf,
                      ]}
                    >
                      ★
                    </Text>
                  ))}
                  <Text style={styles.ratingCount}>
                    ({offer.ratingCount})
                  </Text>
                </View>
              </View>
              <View style={styles.offerDetails}>
                <Text style={styles.offerPrice}>₦{offer.price}</Text>
                <View style={styles.offerMeta}>
                  <Text style={styles.offerMetaText}>{offer.eta} ETA</Text>
                  <Text style={styles.offerMetaText}>{offer.distance}</Text>
                </View>
              </View>
              <View style={styles.offerActions}>
                <Pressable
                  accessibilityLabel={`Decline ${offer.riderName}`}
                  accessibilityRole="button"
                  onPress={() => handleDecline(offer.id)}
                  style={styles.declineButton}
                  testID={`rider-offer-decline-${offer.id}`}
                >
                  <Text style={styles.declineText}>Decline</Text>
                </Pressable>
                <HardShadowButton
                  label="Accept"
                  onPress={() => handleAccept(offer.id)}
                  testID={`rider-offer-accept-${offer.id}`}
                />
              </View>
            </View>
          ))}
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
    gap: 16,
    maxWidth: 343,
    width: '100%',
  },
  offerCard: {
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    width: '100%',
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  offerVehicle: {
    color: DESIGN.text,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  offerModel: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },
  offerRider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  riderName: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  star: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },
  starFilled: {
    color: colors.warning,
  },
  starHalf: {
    color: colors.textMuted,
  },
  ratingCount: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginLeft: 4,
  },
  offerDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  offerPrice: {
    color: DESIGN.text,
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  offerMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  offerMetaText: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },
  offerActions: {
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
    width: '52%',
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
    width: '100%',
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },
});
