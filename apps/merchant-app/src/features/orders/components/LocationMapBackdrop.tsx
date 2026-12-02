import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
} from 'react-native';

import {
  StaticMapBackdrop,
  type LocationMapBackdropProps,
} from './StaticMapBackdrop';
import {
  MAPBOX_ACCESS_TOKEN,
  MAPBOX_ADDRESS_CENTER,
  MAPBOX_STATIONS,
} from './mapboxConfig';

const ADDRESS_ZOOM = 12.6;
const MAX_IMAGE_SIZE = 1024;
const MAP_BLEED = 56;
const PIN_COLOR = '#1769ff';
const STATION_PIN_COLOR = 'ff6a00';
const GEOCODE_TYPES = 'address,place,locality,neighborhood,poi';

type LatLng = {
  lng: number;
  lat: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function finiteOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Converts a map offset from the centre into a new lat/lng. */
function offsetCenter(center: LatLng, dx: number, dy: number, zoom: number) {
  const scale = 256 * 2 ** zoom;
  const sinLat = Math.sin((center.lat * Math.PI) / 180);
  const worldX = (center.lng + 180) / 360;
  const worldY =
    0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI);

  const nextX = worldX + dx / scale;
  const nextY = worldY + dy / scale;
  const lng = nextX * 360 - 180;
  const latitudeRadians = Math.PI - 2 * Math.PI * nextY;
  const lat =
    (180 / Math.PI) *
    Math.atan(0.5 * (Math.exp(latitudeRadians) - Math.exp(-latitudeRadians)));

  return {
    lng,
    lat: clamp(lat, -85, 85),
  };
}

function mapSize(width: number, height: number) {
  return {
    width: clamp(Math.round(width), 1, MAX_IMAGE_SIZE),
    height: clamp(Math.round(height), 1, MAX_IMAGE_SIZE),
  };
}

function addressMapUrl(center: LatLng, width: number, height: number) {
  const size = mapSize(width, height);
  return `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/${center.lng},${center.lat},${ADDRESS_ZOOM},0/${size.width}x${size.height}?access_token=${encodeURIComponent(MAPBOX_ACCESS_TOKEN)}`;
}

function stationMapUrl(width: number, height: number) {
  const size = mapSize(width, height);
  const pins = MAPBOX_STATIONS.map(
    (station) =>
      `pin-s+${STATION_PIN_COLOR}(${station.lng},${station.lat})`
  ).join(',');
  return `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/${pins}/auto/${size.width}x${size.height}?access_token=${encodeURIComponent(MAPBOX_ACCESS_TOKEN)}&padding=100,80,300,80`;
}

function formatCoordinates({ lat, lng }: LatLng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return 'Unknown location';
  }
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

async function reverseGeocode(coords: LatLng) {
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${coords.lng},${coords.lat}.json?access_token=${encodeURIComponent(MAPBOX_ACCESS_TOKEN)}&limit=1&language=en&types=${GEOCODE_TYPES}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Geocoding failed (${response.status})`);
  }

  const data = (await response.json()) as {
    features?: Array<{ place_name?: string; text?: string }>;
  };
  const feature = data.features?.[0];
  return feature?.place_name?.trim() || feature?.text?.trim() || null;
}

/**
 * Native Mapbox layer. Real Mapbox tiles are shown through the Static Images
 * API so no extra native map dependency is required. The map can be dragged
 * and the selected point is reverse-geocoded into a human-readable address.
 * The web build uses the fully interactive GL map instead.
 */
export function LocationMapBackdrop({
  mode,
  onPositionChange,
}: LocationMapBackdropProps) {
  const { width, height } = useWindowDimensions();
  const mapHeight = clamp(Math.round(height * 0.65), 420, MAX_IMAGE_SIZE);
  const [center, setCenter] = useState<LatLng>(MAPBOX_ADDRESS_CENTER);
  const [address, setAddress] = useState<string | null>(null);
  const [addressError, setAddressError] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const pan = useRef(new Animated.ValueXY()).current;
  const touchStart = useRef({ x: width / 2, y: mapHeight / 2 });
  const centerRef = useRef(center);
  const sizeRef = useRef({ width, mapHeight });
  const onPositionChangeRef = useRef(onPositionChange);
  const geocodeSequence = useRef(0);

  useEffect(() => {
    centerRef.current = center;
  }, [center]);

  useEffect(() => {
    sizeRef.current = { width, mapHeight };
  }, [mapHeight, width]);

  useEffect(() => {
    onPositionChangeRef.current = onPositionChange;
  }, [onPositionChange]);

  const requestWidth = width + MAP_BLEED * 2;
  const requestHeight = mapHeight + MAP_BLEED * 2;
  const targetUri = useMemo(() => {
    const uri =
      mode === 'station'
        ? stationMapUrl(requestWidth, requestHeight)
        : addressMapUrl(center, requestWidth, requestHeight);
    return retryKey > 0 ? `${uri}&retry=${retryKey}` : uri;
  }, [center, mode, requestHeight, requestWidth, retryKey]);

  const [visibleUri, setVisibleUri] = useState(targetUri);
  const [incomingUri, setIncomingUri] = useState<string | null>(null);
  const targetUriRef = useRef(targetUri);

  useEffect(() => {
    targetUriRef.current = targetUri;
  }, [targetUri]);

  useEffect(() => {
    if (targetUri !== visibleUri && targetUri !== incomingUri) {
      setIncomingUri(targetUri);
    }
  }, [incomingUri, targetUri, visibleUri]);

  const resolveAddress = useCallback(async (coords: LatLng) => {
    if (!MAPBOX_ACCESS_TOKEN) return;

    const sequence = ++geocodeSequence.current;
    try {
      const next = (await reverseGeocode(coords)) ?? formatCoordinates(coords);
      if (sequence !== geocodeSequence.current) return;
      setAddress(next);
      setAddressError(false);
      onPositionChangeRef.current?.(next);
    } catch {
      if (sequence !== geocodeSequence.current) return;
      const next = formatCoordinates(coords);
      setAddress(next);
      setAddressError(true);
      onPositionChangeRef.current?.(next);
    }
  }, []);

  useEffect(() => {
    if (mode !== 'address') return;
    void resolveAddress(centerRef.current);
    return () => {
      geocodeSequence.current += 1;
    };
  }, [mode, resolveAddress]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event: GestureResponderEvent) => {
          const { locationX, locationY } = event.nativeEvent;
          const currentSize = sizeRef.current;
          touchStart.current = {
            x: finiteOrNull(locationX) ?? currentSize.width / 2,
            y: finiteOrNull(locationY) ?? currentSize.mapHeight / 2,
          };
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event(
          [null, { dx: pan.x, dy: pan.y }],
          { useNativeDriver: false }
        ),
        onPanResponderRelease: (_, gesture) => {
          const currentSize = sizeRef.current;
          const isTap =
            Math.abs(gesture.dx) < 6 && Math.abs(gesture.dy) < 6;
          const next = isTap
            ? offsetCenter(
                centerRef.current,
                touchStart.current.x - currentSize.width / 2,
                touchStart.current.y - currentSize.mapHeight / 2,
                ADDRESS_ZOOM
              )
            : offsetCenter(
                centerRef.current,
                -gesture.dx,
                -gesture.dy,
                ADDRESS_ZOOM
              );

          if (!Number.isFinite(next.lat) || !Number.isFinite(next.lng)) {
            pan.setValue({ x: 0, y: 0 });
            return;
          }

          if (isTap) {
            pan.setValue({ x: 0, y: 0 });
          }

          setCenter(next);
          centerRef.current = next;
          void resolveAddress(next);
        },
        onPanResponderTerminate: () => {
          pan.setValue({ x: 0, y: 0 });
        },
      }),
    [pan, resolveAddress]
  );

  const handleIncomingLoad = () => {
    if (!incomingUri || incomingUri !== targetUriRef.current) return;
    setVisibleUri(incomingUri);
    setIncomingUri(null);
    setImageError(false);
    pan.setValue({ x: 0, y: 0 });
  };

  const handleImageError = () => {
    setImageError(true);
    pan.setValue({ x: 0, y: 0 });
  };

  const recenter = () => {
    pan.setValue({ x: 0, y: 0 });
    setCenter(MAPBOX_ADDRESS_CENTER);
    centerRef.current = MAPBOX_ADDRESS_CENTER;
    void resolveAddress(MAPBOX_ADDRESS_CENTER);
  };

  if (!MAPBOX_ACCESS_TOKEN) {
    return (
      <StaticMapBackdrop
        mode={mode}
        onPositionChange={onPositionChange}
      />
    );
  }

  return (
    <View style={styles.root} testID="location-map">
      <View
        style={[styles.mapViewport, { height: mapHeight, width }]}
        {...(mode === 'address' ? responder.panHandlers : {})}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.mapLayer,
            {
              height: requestHeight,
              left: -MAP_BLEED,
              top: -MAP_BLEED,
              transform: pan.getTranslateTransform(),
              width: requestWidth,
            },
          ]}
        >
          <Image
            accessibilityIgnoresInvertColors
            onError={handleImageError}
            resizeMode="cover"
            source={{ uri: visibleUri }}
            style={styles.mapImage}
            testID="location-map-image"
          />
          {incomingUri ? (
            <Image
              accessibilityIgnoresInvertColors
              onError={handleImageError}
              onLoad={handleIncomingLoad}
              resizeMode="cover"
              source={{ uri: incomingUri }}
              style={[styles.mapImage, styles.incomingImage]}
              testID="location-map-image-incoming"
            />
          ) : null}
        </Animated.View>

        {mode === 'address' ? (
          <View
            pointerEvents="none"
            style={[
              styles.marker,
              {
                left: width / 2 - 11,
                top: mapHeight / 2 - 11,
              },
            ]}
          />
        ) : null}
      </View>

      <View pointerEvents="none" style={styles.mapHint}>
        <Text style={styles.mapHintText}>
          {mode === 'station'
            ? 'Choose a pickup station from the list'
            : 'Drag map or tap to set'}
        </Text>
      </View>

      {mode === 'address' ? (
        <>
          <Pressable
            accessibilityLabel="Recenter map"
            accessibilityRole="button"
            onPress={recenter}
            style={styles.recenter}
            testID="location-map-recenter"
          >
            <Text style={styles.recenterText}>◎</Text>
          </Pressable>
          <View
            pointerEvents="none"
            style={[styles.addressBubble, { maxWidth: width - 32 }]}
          >
            <Text numberOfLines={2} style={styles.addressText}>
              {address ?? 'Finding address…'}
            </Text>
            {addressError ? (
              <Text style={styles.addressHint}>
                Address lookup failed. Showing approximate coordinates.
              </Text>
            ) : null}
          </View>
        </>
      ) : null}

      {imageError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>Map could not load.</Text>
          <Pressable
            accessibilityLabel="Retry map"
            accessibilityRole="button"
            onPress={() => {
              setImageError(false);
              setRetryKey((current) => current + 1);
            }}
            style={styles.retryButton}
            testID="location-map-retry"
          >
            <Text style={styles.retryLabel}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#e9eef2',
  },
  mapViewport: {
    backgroundColor: '#e9eef2',
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
  },
  mapLayer: {
    left: 0,
    position: 'absolute',
    top: 0,
  },
  mapImage: {
    backgroundColor: '#e9eef2',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  incomingImage: {
    opacity: 0,
  },
  marker: {
    backgroundColor: PIN_COLOR,
    borderColor: '#ffffff',
    borderRadius: 11,
    borderWidth: 3,
    height: 22,
    position: 'absolute',
    width: 22,
  },
  mapHint: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    position: 'absolute',
    top: 12,
  },
  mapHintText: {
    color: '#4c5863',
    fontSize: 12,
  },
  recenter: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 22,
    elevation: 3,
    height: 44,
    justifyContent: 'center',
    position: 'absolute',
    right: 18,
    top: 12,
    width: 44,
  },
  recenterText: {
    color: '#1769ff',
    fontSize: 25,
  },
  addressBubble: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 10,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'absolute',
    top: 58,
  },
  addressText: {
    color: '#1f2937',
    fontSize: 12,
    lineHeight: 17,
  },
  addressHint: {
    color: '#9a3412',
    fontSize: 10,
    lineHeight: 14,
    marginTop: 2,
  },
  errorBanner: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 10,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'absolute',
    right: 16,
    top: 112,
  },
  errorText: {
    color: '#4c5863',
    flex: 1,
    fontSize: 12,
  },
  retryButton: {
    backgroundColor: '#ff6a00',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  retryLabel: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});
