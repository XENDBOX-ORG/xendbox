import { useEffect, useMemo, useRef, useState } from "react";

import {
  getBearing,
  interpolateRoute,
  type Coordinate,
} from "./routeGeometry";

const DEMO_INTERVAL_MS = 120;
const DEMO_SPEED = 0.0025;
const LIVE_INTERVAL_MS = 60;
const LIVE_EASING = 0.22;
const LIVE_ARRIVAL_SQ = 1e-10;

export type LiveRiderLocation = {
  coordinate: Coordinate;
  /** Optional heading in degrees from the tracking feed. */
  bearing?: number;
};

type UseRiderMovementOptions = {
  route: Coordinate[];
  /**
   * Latest rider position from live tracking (for example, Socket.IO).
   * When supplied, the demo animation pauses and the marker eases toward
   * each new update instead of jumping.
   */
  liveLocation?: LiveRiderLocation | null;
  /** Set false to disable the demo animation entirely. */
  animate?: boolean;
};

type RiderMovement = {
  coordinate: Coordinate;
  bearing: number;
};

export function useRiderMovement({
  route,
  liveLocation,
  animate = true,
}: UseRiderMovementOptions): RiderMovement {
  const [progress, setProgress] = useState(0);
  const [liveCoordinate, setLiveCoordinate] =
    useState<Coordinate | null>(null);
  const liveCoordinateRef = useRef<Coordinate | null>(null);
  const previousCoordinateRef = useRef<Coordinate | null>(null);
  const isLive = Boolean(liveLocation);
  const liveLongitude = liveLocation?.coordinate[0];
  const liveLatitude = liveLocation?.coordinate[1];

  // Restart the demo whenever the road geometry changes.
  useEffect(() => {
    setProgress(0);
  }, [route]);

  // Demo animation only runs while there is no live rider feed.
  useEffect(() => {
    if (isLive || !animate) return;

    const interval = setInterval(() => {
      setProgress((current) =>
        current >= 1 ? 0 : current + DEMO_SPEED,
      );
    }, DEMO_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [animate, isLive]);

  // Drop stale live positions when tracking stops so a later session does
  // not animate across the map from the previous rider position.
  useEffect(() => {
    if (isLive) return;
    liveCoordinateRef.current = null;
    setLiveCoordinate(null);
  }, [isLive]);

  // Ease toward each live GPS update instead of jumping between points.
  useEffect(() => {
    if (liveLongitude === undefined || liveLatitude === undefined) {
      return;
    }

    const target: Coordinate = [liveLongitude, liveLatitude];
    const current = liveCoordinateRef.current;

    if (!current) {
      liveCoordinateRef.current = target;
      setLiveCoordinate(target);
      return;
    }

    if (current[0] === target[0] && current[1] === target[1]) {
      return;
    }

    const interval = setInterval(() => {
      const from = liveCoordinateRef.current;
      if (!from) {
        clearInterval(interval);
        return;
      }

      const next: Coordinate = [
        from[0] + (target[0] - from[0]) * LIVE_EASING,
        from[1] + (target[1] - from[1]) * LIVE_EASING,
      ];
      const remainingX = target[0] - next[0];
      const remainingY = target[1] - next[1];
      const arrived =
        remainingX * remainingX + remainingY * remainingY <=
        LIVE_ARRIVAL_SQ;
      const resolved = arrived ? target : next;

      liveCoordinateRef.current = resolved;
      setLiveCoordinate(resolved);

      if (arrived) {
        clearInterval(interval);
      }
    }, LIVE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [liveLatitude, liveLongitude]);

  const routeCoordinate = useMemo(
    () => interpolateRoute(route, progress),
    [progress, route],
  );

  const coordinate = liveLocation
    ? liveCoordinate ?? liveLocation.coordinate
    : routeCoordinate;

  const movementBearing = previousCoordinateRef.current
    ? getBearing(previousCoordinateRef.current, coordinate)
    : 0;

  useEffect(() => {
    previousCoordinateRef.current = coordinate;
  }, [coordinate[0], coordinate[1]]);

  return {
    coordinate,
    bearing: liveLocation?.bearing ?? movementBearing,
  };
}
