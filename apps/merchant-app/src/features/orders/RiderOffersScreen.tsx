import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import type { RoleStackParamList } from '../../navigation/types';
import {
  colors,
  fonts,
  fontSize,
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
  secondsLeft: number;
};

const INITIAL_OFFERS: RiderOffer[] = [
  {
    id: 'offer-1',
    vehicle: 'Bike',
    model: 'Qlink Xranger 200cc',
    riderName: 'James John',
    rating: 4.5,
    ratingCount: 232,
    price: 4700,
    eta: '14 min.',
    distance: '9.8 km',
    secondsLeft: 60,
  },
  {
    id: 'offer-2',
    vehicle: 'Bike',
    model: 'Qlink Xranger 200cc',
    riderName: 'James John',
    rating: 4.5,
    ratingCount: 232,
    price: 4700,
    eta: '14 min.',
    distance: '4.2 km',
    secondsLeft: 60,
  },
  {
    id: 'offer-3',
    vehicle: 'Car',
    model: 'Toyota Camry',
    riderName: 'James John',
    rating: 4.5,
    ratingCount: 232,
    price: 5000,
    eta: '12 min.',
    distance: '7.2 km',
    secondsLeft: 105,
  },
  {
    id: 'offer-4',
    vehicle: 'Bicycle',
    model: 'Bicycle',
    riderName: 'James John',
    rating: 4.5,
    ratingCount: 232,
    price: 6200,
    eta: '9 min.',
    distance: '10.6 km',
    secondsLeft: 116,
  },
];

export type RiderOffersScreenProps = {
  onBack?: () => void;
  onDecline?: (offerId: string) => void;
  onAccept?: (offerId: string) => void;
  initialOffers?: RiderOffer[];
};

export function RiderOffersScreen({
  onBack,
  onDecline,
  onAccept,
  initialOffers,
}: RiderOffersScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const route =
    useRoute<RouteProp<RoleStackParamList, 'RiderOffers'>>();

  const [offers, setOffers] = useState<RiderOffer[]>(
    initialOffers ?? route.params?.offers ?? INITIAL_OFFERS,
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setOffers((current) =>
        current
          .map((offer) => ({
            ...offer,
            secondsLeft: Math.max(0, offer.secondsLeft - 1),
          }))
          .filter((offer) => offer.secondsLeft > 0),
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleDecline = (id: string) => {
    setOffers((current) => current.filter((offer) => offer.id !== id));
    onDecline?.(id);
  };

  const handleAccept = (id: string) => {
    onAccept?.(id);
    navigation.navigate('OrderSummary');
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={12}
          testID="rider-offers-back"
        >
          <View style={styles.backIconRotated}>
            <ChevronDownIcon color={colors.ink} />
          </View>
        </Pressable>

        <Text style={styles.headerTitle}>Rider offers</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {offers.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No offers available</Text>
            <Text style={styles.emptyDescription}>
              We're still looking for available couriers.
            </Text>
          </View>
        ) : (
          offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onDecline={() => handleDecline(offer.id)}
              onAccept={() => handleAccept(offer.id)}
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

function OfferCard({
  offer,
  onDecline,
  onAccept,
}: {
  offer: RiderOffer;
  onDecline: () => void;
  onAccept: () => void;
}) {
  const progress = Math.max(
    0,
    Math.min(100, (offer.secondsLeft / 120) * 100),
  );

  return (
    <View style={styles.offerCard}>
      <View style={styles.vehicleBadge}>
        <Text style={styles.vehicleBadgeText}>{offer.vehicle}</Text>
      </View>

      <View style={styles.cardMain}>
        <View style={styles.riderSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>JJ</Text>
          </View>

          <View style={styles.riderDetails}>
            <Text style={styles.vehicleName}>{offer.model}</Text>
            <Text style={styles.riderName}>{offer.riderName}</Text>

            <View style={styles.ratingRow}>
              <Text style={styles.star}>★</Text>
              <Text style={styles.ratingText}>
                {offer.rating} ({offer.ratingCount})
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.priceDetails}>
          <Text style={styles.price}>
            ₦{offer.price.toLocaleString('en-NG')}
          </Text>
          <Text style={styles.eta}>{offer.eta} ETA</Text>
          <Text style={styles.distance}>{offer.distance}</Text>
        </View>
      </View>

      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress}%` },
            ]}
          />
        </View>

        <Text style={styles.countdown}>
          {offer.secondsLeft}s left
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decline ${offer.model}`}
          onPress={onDecline}
          style={styles.declineShadowWrap}
          testID={`rider-offer-decline-${offer.id}`}
        >
          <View style={styles.declineShadow} />
          <View style={styles.declineButton}>
            <Text style={styles.declineText}>Decline</Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Accept ${offer.model}`}
          onPress={onAccept}
          style={styles.acceptShadowWrap}
          testID={`rider-offer-accept-${offer.id}`}
        >
          <View style={styles.acceptShadow} />
          <View style={styles.acceptButton}>
            <Text style={styles.acceptText}>Accept</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
    flex: 1,
  },

  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
  },

  backButton: {
    height: 28,
    justifyContent: 'center',
    width: 20,
  },

  backIconRotated: {
    transform: [{ rotate: '90deg' }],
  },

  headerTitle: {
    color: colors.ink,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 28,
    gap: 14,
  },

  offerCard: {
    backgroundColor: colors.white,
    borderColor: '#F3B77F',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 10,
  },

  vehicleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF3E8',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6,
  },

  vehicleBadgeText: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },

  cardMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },

  riderSection: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },

  avatar: {
    alignItems: 'center',
    backgroundColor: '#D9E5EF',
    borderRadius: 24,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },

  avatarText: {
    color: '#31516B',
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
  },

  riderDetails: {
    flex: 1,
    gap: 3,
  },

  vehicleName: {
    color: colors.ink,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
  },

  riderName: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
  },

  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
  },

  star: {
    color: '#F5B800',
    fontSize: fontSize.sm,
  },

  ratingText: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },

  priceDetails: {
    alignItems: 'flex-end',
    minWidth: 88,
  },

  price: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 27,
  },

  eta: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
  },

  distance: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
  },

  progressRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
    marginBottom: 10,
  },

  progressTrack: {
    backgroundColor: '#B8BAC1',
    borderRadius: 8,
    flex: 1,
    height: 4,
    overflow: 'hidden',
  },

  progressFill: {
    backgroundColor: colors.brand,
    borderRadius: 8,
    height: 4,
  },

  countdown: {
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    minWidth: 50,
    textAlign: 'right',
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
  },

  declineShadowWrap: {
    flex: 1,
    position: 'relative',
  },

  declineShadow: {
    backgroundColor: colors.ink,
    borderRadius: radius.sm,
    bottom: -3,
    left: 3,
    position: 'absolute',
    right: -3,
    top: 3,
  },

  declineButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.ink,
    borderRadius: radius.sm,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 45,
  },

  declineText: {
    color: colors.ink,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
  },

  acceptShadowWrap: {
    flex: 1,
    position: 'relative',
  },

  acceptShadow: {
    backgroundColor: colors.ink,
    borderRadius: radius.sm,
    bottom: -3,
    left: 3,
    position: 'absolute',
    right: -3,
    top: 3,
  },

  acceptButton: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderRadius: radius.sm,
    justifyContent: 'center',
    minHeight: 45,
  },

  acceptText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },

  emptyTitle: {
    color: colors.ink,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
  },

  emptyDescription: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    marginTop: 8,
  },
});
