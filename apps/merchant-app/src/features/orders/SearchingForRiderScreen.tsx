import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MapboxGL from "@rnmapbox/maps";

import type { RoleStackParamList } from "../../navigation/types";
import { Screen } from "../../shared/components/Screen/Screen";
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
  radius,
} from "../../shared/theme";
import { MAPBOX_ACCESS_TOKEN } from "./components/mapboxConfig";
import type { Coordinate } from "./components/routeGeometry";
import type { RiderOffer } from "./RiderOffersScreen";
import { subscribeToRiderOffers } from "./riderSearch";
import { useRiderMovement } from "./components/useRiderMovement";
import type { LiveRiderLocation } from "./components/useRiderMovement";
import { useRouteGeometry } from "./components/useRouteGeometry";

MapboxGL.setAccessToken(MAPBOX_ACCESS_TOKEN);

export type SearchingForRiderScreenProps = {
  onBack?: () => void;
  onCancel?: () => void;

  /** Called when the backend returns available rider offers. */
  onRidersFound?: (offers: RiderOffer[]) => void;

  onChangePrice?: () => void;
  onAccept?: () => void;

  initialOffer?: number;

  pickupAddress?: string;
  dropoffAddress?: string;

  pickupCoordinate?: Coordinate;
  dropoffCoordinate?: Coordinate;

  /**
   * Road geometry from your routing API. When omitted, the screen requests
   * geometry from the Mapbox Directions API using the pickup/drop-off points.
   */
  routeCoordinates?: Coordinate[];

  /**
   * Latest rider position from live tracking (for example, a Socket.IO
   * subscription). Supplying this pauses the demo animation and smoothly
   * interpolates between successive GPS updates.
   */
  riderLocation?: LiveRiderLocation | null;

  /** Set false to disable the demo route animation. */
  animateRider?: boolean;
};

const DEFAULT_PICKUP: Coordinate = [3.3792, 6.5142];
const DEFAULT_DROPOFF: Coordinate = [3.5021, 6.4312];

const SEARCH_TIMEOUT_MS = 60_000;

type SearchStatus = "searching" | "timed-out";

export function SearchingForRiderScreen({
  onBack,
  onCancel,
  onRidersFound,
  onChangePrice,
  onAccept,
  initialOffer = 4500,
  pickupAddress = "12 Herbert Macaulay, Yaba",
  dropoffAddress = "1B Ajaota, Lekki",
  pickupCoordinate = DEFAULT_PICKUP,
  dropoffCoordinate = DEFAULT_DROPOFF,
  routeCoordinates,
  riderLocation,
  animateRider = true,
}: SearchingForRiderScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const searchRoute =
    useRoute<RouteProp<RoleStackParamList, "SearchingForRider">>();

  const [offer, setOffer] = useState(
    searchRoute.params?.offer ?? initialOffer,
  );

  const [searchStatus, setSearchStatus] =
    useState<SearchStatus>("searching");
  const [searchAttempt, setSearchAttempt] = useState(0);

  // Backend-driven rider offers. The searching screen stays open when no
  // riders are found; only a non-empty offer list triggers onRidersFound.
  useEffect(() => {
    setSearchStatus("searching");

    const unsubscribe = subscribeToRiderOffers((offers) => {
      if (offers.length > 0) {
        onRidersFound?.(offers);
      }
    });

    // Search timeout only offers retry/cancel; it does not navigate to an
    // empty offers screen. Transition happens on backend-provided offers.
    const timeout = setTimeout(() => {
      setSearchStatus("timed-out");
    }, SEARCH_TIMEOUT_MS);

    return () => {
      unsubscribe?.();
      clearTimeout(timeout);
    };
  }, [onRidersFound, searchAttempt]);

  // Road-following route geometry: caller-supplied, else Mapbox Directions,
  // else a straight line between pickup and drop-off.
  const route = useRouteGeometry(
    pickupCoordinate,
    dropoffCoordinate,
    routeCoordinates,
  );

  // Rider position: demo animation by default; live tracking wins when
  // `riderLocation` is supplied, with smoothing between GPS updates.
  const { coordinate: bikeCoordinate, bearing: bikeBearing } =
    useRiderMovement({
      route,
      liveLocation: riderLocation,
      animate: animateRider,
    });

  const routeShape = useMemo(
    () => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: route,
      },
    }),
    [route],
  );

  const handleChangePrice = () => {
    if (onChangePrice) {
      onChangePrice();
      return;
    }

    navigation.popTo("PriceBid");
  };

  const handleAccept = () => {
    onAccept?.();
    navigation.navigate("RiderOffers", {});
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    navigation.goBack();
  };

  return (
    <Screen edges={[]} style={styles.screen}>
      {/* Full-screen map */}
      <MapboxGL.MapView
        style={styles.map}
        styleURL={MapboxGL.StyleURL.Street}
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled
        scaleBarEnabled={false}
        rotateEnabled
        pitchEnabled
        scrollEnabled
        zoomEnabled
        testID="searching-map"
      >
        <MapboxGL.Camera
          centerCoordinate={[
            (pickupCoordinate[0] + dropoffCoordinate[0]) / 2,
            (pickupCoordinate[1] + dropoffCoordinate[1]) / 2,
          ]}
          zoomLevel={12.5}
          animationMode="flyTo"
          animationDuration={1200}
        />

        {/* Route */}
        <MapboxGL.ShapeSource
          id="delivery-route-source"
          shape={routeShape}
        >
          <MapboxGL.LineLayer
            id="delivery-route-outline"
            style={{
              lineColor: "#FFFFFF",
              lineWidth: 7,
              lineCap: "round",
              lineJoin: "round",
            }}
          />

          <MapboxGL.LineLayer
            id="delivery-route"
            style={{
              lineColor: "#3020C9",
              lineWidth: 4,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        </MapboxGL.ShapeSource>

        {/* Pickup marker */}
        <MapboxGL.PointAnnotation
          id="pickup-marker"
          coordinate={pickupCoordinate}
        >
          <View style={styles.pickupMarker}>
            <View style={styles.pickupMarkerInner} />
          </View>
        </MapboxGL.PointAnnotation>

        {/* Drop-off marker */}
        <MapboxGL.PointAnnotation
          id="dropoff-marker"
          coordinate={dropoffCoordinate}
        >
          <View style={styles.dropoffMarker}>
            <View style={styles.dropoffMarkerInner} />
          </View>
        </MapboxGL.PointAnnotation>

        {/* Moving motorbike */}
        <MapboxGL.PointAnnotation
          id="rider-bike-marker"
          coordinate={bikeCoordinate}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.bikeMarker}>
            <View
              style={{
                transform: [{ rotate: `${bikeBearing}deg` }],
              }}
            >
              <Text style={styles.bikeEmoji}>🏍️</Text>
            </View>
          </View>
        </MapboxGL.PointAnnotation>
      </MapboxGL.MapView>

      {/* Top controls */}
      <View style={styles.topControls}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={handleBack}
          style={styles.mapControl}
          testID="searching-back"
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Cancel search"
          accessibilityRole="button"
          onPress={onCancel ?? (() => navigation.goBack())}
          style={styles.mapControl}
          testID="searching-cancel"
        >
          <Text style={styles.cancelIcon}>×</Text>
        </Pressable>
      </View>

      {/* Bottom sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.sheetHandle} />

        <Text style={styles.searchingTitle}>
          {searchStatus === "timed-out"
            ? "No riders found yet"
            : "Searching for riders nearby..."}
        </Text>

        {searchStatus === "timed-out" ? (
          <View style={styles.timeoutActions}>
            <Text style={styles.timeoutText}>
              Still searching for available couriers. Try again or cancel.
            </Text>

            <Pressable
              accessibilityLabel="Retry search"
              accessibilityRole="button"
              onPress={() => {
                setSearchStatus("searching");
                setSearchAttempt((current) => current + 1);
              }}
              style={styles.retryButton}
              testID="searching-retry"
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Offer */}
        <View style={styles.offerSection}>
          <Text style={styles.offerLabel}>Your offer</Text>

          <View style={styles.offerRow}>
            <Pressable
              accessibilityLabel="Decrease offer by 100 naira"
              accessibilityRole="button"
              onPress={() =>
                setOffer((current) => Math.max(1000, current - 100))
              }
              style={styles.offerAdjustButton}
              testID="searching-decrease-offer"
            >
              <Text style={styles.adjustButtonText}>-100</Text>
            </Pressable>

            <Text style={styles.offerValue}>
              ₦{offer.toLocaleString("en-NG")}
            </Text>

            <Pressable
              accessibilityLabel="Increase offer by 100 naira"
              accessibilityRole="button"
              onPress={() => setOffer((current) => current + 100)}
              style={styles.offerAdjustButton}
              testID="searching-increase-offer"
            >
              <Text style={styles.adjustButtonText}>+100</Text>
            </Pressable>
          </View>
        </View>

        {/* Change price */}
        <Pressable
          accessibilityLabel="Change price"
          accessibilityRole="button"
          onPress={handleChangePrice}
          style={styles.changePriceButton}
          testID="searching-change-price"
        >
          <Text style={styles.changePriceText}>Change price</Text>
        </Pressable>

        {/* Addresses */}
        <View style={styles.addressSection}>
          <View style={styles.timeline}>
            <View style={styles.pickupDot} />
            <View style={styles.timelineLine} />
            <View style={styles.dropoffDot} />
          </View>

          <View style={styles.addresses}>
            <View style={styles.addressItem}>
              <Text style={styles.addressLabel}>Pickup</Text>
              <Text style={styles.addressValue}>
                {pickupAddress}
              </Text>
            </View>

            <View style={styles.addressItem}>
              <Text style={styles.addressLabel}>Drop-off</Text>
              <Text style={styles.addressValue}>
                {dropoffAddress}
              </Text>
            </View>
          </View>
        </View>

        {/* Optional cancel action */}
        {onCancel ? (
          <Pressable
            accessibilityRole="button"
            onPress={onCancel}
            style={styles.cancelSearchButton}
          >
            <Text style={styles.cancelSearchText}>Cancel search</Text>
          </Pressable>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
    flex: 1,
  },

  map: StyleSheet.absoluteFill,

  topControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 48,
  },

  mapControl: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 24,
    elevation: 4,
    height: 42,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    width: 42,
  },

  backIcon: {
    color: colors.text,
    fontSize: 32,
    lineHeight: 36,
  },

  cancelIcon: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 32,
  },

  pickupMarker: {
    alignItems: "center",
    backgroundColor: "#F04444",
    borderColor: colors.white,
    borderRadius: 18,
    borderWidth: 3,
    height: 28,
    justifyContent: "center",
    width: 28,
  },

  pickupMarkerInner: {
    backgroundColor: colors.white,
    borderRadius: 4,
    height: 8,
    width: 8,
  },

  dropoffMarker: {
    alignItems: "center",
    backgroundColor: "#2FC053",
    borderColor: colors.white,
    borderRadius: 18,
    borderWidth: 3,
    height: 24,
    justifyContent: "center",
    width: 24,
  },

  dropoffMarkerInner: {
    backgroundColor: colors.white,
    borderRadius: 4,
    height: 6,
    width: 6,
  },

  bikeMarker: {
    alignItems: "center",
    backgroundColor: "rgba(255, 106, 0, 0.18)",
    borderColor: "rgba(255, 106, 0, 0.4)",
    borderRadius: 30,
    borderWidth: 1,
    height: 58,
    justifyContent: "center",
    width: 58,
  },

  bikeEmoji: {
    fontSize: 25,
  },

  bottomSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    bottom: 0,
    elevation: 12,
    left: 0,
    paddingBottom: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
    position: "absolute",
    right: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },

  sheetHandle: {
    alignSelf: "center",
    backgroundColor: "#D0D0D0",
    borderRadius: 4,
    height: 4,
    marginBottom: 18,
    width: 44,
  },

  searchingTitle: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
    marginBottom: 14,
  },

  timeoutActions: {
    marginBottom: 12,
  },

  timeoutText: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    marginBottom: 10,
  },

  retryButton: {
    alignItems: "center",
    backgroundColor: colors.brand,
    borderRadius: radius.sm,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  retryText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
  },

  offerSection: {
    alignItems: "center",
    marginBottom: 12,
  },

  offerLabel: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    marginBottom: 4,
  },

  offerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },

  offerAdjustButton: {
    alignItems: "center",
    backgroundColor: colors.brand,
    borderRadius: radius.sm,
    height: 46,
    justifyContent: "center",
    width: 58,
  },

  adjustButtonText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
  },

  offerValue: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 38,
  },

  changePriceButton: {
    alignItems: "center",
    backgroundColor: "#B9BBC2",
    borderRadius: radius.sm,
    justifyContent: "center",
    minHeight: 44,
    marginBottom: 16,
    width: "100%",
  },

  changePriceText: {
    color: "#65666C",
    fontFamily: fonts.semibold,
    fontSize: fontSize.base,
  },

  addressSection: {
    flexDirection: "row",
    minHeight: 78,
  },

  timeline: {
    alignItems: "center",
    marginRight: 14,
    paddingTop: 4,
    width: 20,
  },

  pickupDot: {
    backgroundColor: colors.brand,
    borderRadius: 8,
    height: 14,
    width: 14,
    zIndex: 1,
  },

  timelineLine: {
    backgroundColor: "#B9BBC2",
    flex: 1,
    width: 2,
  },

  dropoffDot: {
    backgroundColor: "#2FC053",
    borderRadius: 8,
    height: 14,
    width: 14,
    zIndex: 1,
  },

  addresses: {
    flex: 1,
    justifyContent: "space-between",
  },

  addressItem: {
    gap: 2,
  },

  addressLabel: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  },

  addressValue: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
  },

  cancelSearchButton: {
    alignItems: "center",
    marginTop: 8,
    paddingVertical: 8,
  },

  cancelSearchText: {
    color: colors.danger,
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
  },
});
