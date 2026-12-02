import { MAPBOX_ACCESS_TOKEN } from "./mapboxConfig";

export type Coordinate = [number, number]; // [longitude, latitude]

export type RouteGeometry = {
  coordinates: Coordinate[];
  distanceMeters: number | null;
  durationSeconds: number | null;
};

const DIRECTIONS_ENDPOINT =
  "https://api.mapbox.com/directions/v5/mapbox/driving";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isCoordinate(value: unknown): value is Coordinate {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    isFiniteNumber(value[0]) &&
    isFiniteNumber(value[1])
  );
}

/**
 * Fetches road-following geometry from the Mapbox Directions API.
 *
 * The access token is read from the existing Expo configuration
 * (`EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN`) unless one is passed explicitly.
 */
export async function fetchRouteGeometry(
  pickup: Coordinate,
  dropoff: Coordinate,
  options: { token?: string; signal?: AbortSignal } = {},
): Promise<RouteGeometry | null> {
  const token = (options.token ?? MAPBOX_ACCESS_TOKEN).trim();
  if (!token) return null;

  const waypoints = `${pickup[0]},${pickup[1]};${dropoff[0]},${dropoff[1]}`;
  const url =
    `${DIRECTIONS_ENDPOINT}/${waypoints}` +
    "?alternatives=false&geometries=geojson&overview=full&steps=false" +
    `&access_token=${encodeURIComponent(token)}`;

  const response = await fetch(url, { signal: options.signal });
  if (!response.ok) {
    throw new Error(`Directions request failed (${response.status})`);
  }

  const data = (await response.json()) as {
    routes?: Array<{
      distance?: number;
      duration?: number;
      geometry?: { coordinates?: unknown };
    }>;
  };

  const route = data.routes?.[0];
  const rawCoordinates = route?.geometry?.coordinates;
  if (!Array.isArray(rawCoordinates)) return null;

  const coordinates = rawCoordinates.filter(isCoordinate);
  if (coordinates.length < 2) return null;

  return {
    coordinates,
    distanceMeters: isFiniteNumber(route?.distance) ? route.distance : null,
    durationSeconds: isFiniteNumber(route?.duration) ? route.duration : null,
  };
}

export function interpolateRoute(
  coordinates: Coordinate[],
  progress: number,
): Coordinate {
  if (coordinates.length === 0) {
    return [0, 0];
  }

  if (coordinates.length === 1) {
    return coordinates[0];
  }

  const boundedProgress = Math.max(0, Math.min(progress, 1));
  const segmentCount = coordinates.length - 1;
  const scaledProgress = boundedProgress * segmentCount;
  const segmentIndex = Math.min(
    Math.floor(scaledProgress),
    segmentCount - 1,
  );
  const segmentProgress = scaledProgress - segmentIndex;
  const start = coordinates[segmentIndex];
  const end = coordinates[segmentIndex + 1];

  return [
    start[0] + (end[0] - start[0]) * segmentProgress,
    start[1] + (end[1] - start[1]) * segmentProgress,
  ];
}

export function getBearing(
  start: Coordinate,
  end: Coordinate,
): number {
  const startLongitude = (start[0] * Math.PI) / 180;
  const startLatitude = (start[1] * Math.PI) / 180;
  const endLongitude = (end[0] * Math.PI) / 180;
  const endLatitude = (end[1] * Math.PI) / 180;

  const y =
    Math.sin(endLongitude - startLongitude) * Math.cos(endLatitude);
  const x =
    Math.cos(startLatitude) * Math.sin(endLatitude) -
    Math.sin(startLatitude) *
      Math.cos(endLatitude) *
      Math.cos(endLongitude - startLongitude);

  return (Math.atan2(y, x) * 180) / Math.PI;
}
