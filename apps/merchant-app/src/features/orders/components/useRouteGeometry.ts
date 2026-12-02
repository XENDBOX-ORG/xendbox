import { useEffect, useMemo, useState } from "react";

import {
  fetchRouteGeometry,
  type Coordinate,
} from "./routeGeometry";

/**
 * Returns road-following geometry for the pickup/drop-off pair.
 *
 * A caller-supplied `routeCoordinates` value always wins. Otherwise the
 * Mapbox Directions API is queried, falling back to a straight line between
 * the two points if the request fails or no token is configured.
 */
export function useRouteGeometry(
  pickup: Coordinate,
  dropoff: Coordinate,
  providedRoute?: Coordinate[],
): Coordinate[] {
  const hasProvidedRoute = Boolean(
    providedRoute && providedRoute.length >= 2,
  );
  const [fetchedRoute, setFetchedRoute] = useState<Coordinate[] | null>(
    null,
  );

  useEffect(() => {
    if (hasProvidedRoute) {
      setFetchedRoute(null);
      return;
    }

    let active = true;
    const controller = new AbortController();
    setFetchedRoute(null);

    fetchRouteGeometry(pickup, dropoff, { signal: controller.signal })
      .then((geometry) => {
        if (active && geometry) {
          setFetchedRoute(geometry.coordinates);
        }
      })
      .catch(() => {
        if (active) {
          setFetchedRoute(null);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    hasProvidedRoute,
    pickup[0],
    pickup[1],
    dropoff[0],
    dropoff[1],
  ]);

  return useMemo(() => {
    if (hasProvidedRoute && providedRoute) {
      return providedRoute;
    }
    if (fetchedRoute && fetchedRoute.length >= 2) {
      return fetchedRoute;
    }
    return [pickup, dropoff];
  }, [dropoff, fetchedRoute, hasProvidedRoute, pickup, providedRoute]);
}
