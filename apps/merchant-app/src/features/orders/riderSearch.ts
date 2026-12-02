import type { RiderOffer } from './RiderOffersScreen';

export type RiderOffersListener = (offers: RiderOffer[]) => void;

export type Unsubscribe = () => void;

/**
 * Static offers used until the real rider-search API/socket is wired.
 * All `secondsLeft` values are demo data.
 */
export const STATIC_RIDER_OFFERS: RiderOffer[] = [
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

/**
 * Rider-search integration seam.
 *
 * Currently emits `STATIC_RIDER_OFFERS` once on a microtask (not an arbitrary
 * timer). Replace with the real rider-search API or a Socket.IO subscription.
 * The listener must only be called with `offers.length > 0`; return an
 * `unsubscribe` function.
 */
export function subscribeToRiderOffers(
  listener: RiderOffersListener,
): Unsubscribe {
  let active = true;

  const emit = () => {
    if (active) {
      listener(STATIC_RIDER_OFFERS);
    }
  };

  if (typeof queueMicrotask === 'function') {
    queueMicrotask(emit);
  } else {
    void Promise.resolve().then(emit);
  }

  return () => {
    active = false;
  };
}
