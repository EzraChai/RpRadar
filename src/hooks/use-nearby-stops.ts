import { useEffect, useMemo, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";

import { useMapUserLocation, type UserLocation } from "@/lib/user-location-store";
import type { StopResult } from "./use-stop-search";

export type NearbyStop = StopResult & { distance: number };

export type UserLocationStatus = "locating" | "ready" | "error";

/**
 * Requests the user's position once, when `enabled` first becomes true
 * (i.e. when the Stops tab is opened), to avoid an unnecessary
 * permission prompt on load.
 *
 * Also picks up coordinates reported by the map's find-my-location
 * button, so a blocked permission in the Stops tab can be recovered by
 * using that button (it still requests the browser).
 */
export function useUserLocation(enabled: boolean) {
  const mapCoords = useMapUserLocation();
  const [requestedCoords, setRequestedCoords] = useState<UserLocation | null>(
    null,
  );
  const [status, setStatus] = useState<UserLocationStatus | null>(null);

  useEffect(() => {
    if (!enabled || mapCoords || requestedCoords) return;

    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (cancelled) return null;
        setStatus("locating");
        return Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        });
      })
      .then((position) => {
        if (cancelled || !position) return;
        setRequestedCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, mapCoords, requestedCoords]);

  return { coords: mapCoords ?? requestedCoords, status };
}

const EARTH_RADIUS_METERS = 6371000;

export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(a));
}

/**
 * Returns the stops closest to `coords`, sorted by distance.
 */
export function useNearbyStops(
  stops: StopResult[],
  coords: UserLocation | null,
  limit = 30,
  maxDistanceMeters = 1000,
): NearbyStop[] {
  return useMemo(() => {
    if (!coords) return [];

    return stops
      .filter((s) => typeof s.lat === "number" && typeof s.lon === "number")
      .map((s) => ({
        ...s,
        distance: haversineMeters(coords.lat, coords.lon, s.lat!, s.lon!),
      }))
      .filter((s) => s.distance <= maxDistanceMeters)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);
  }, [stops, coords, limit, maxDistanceMeters]);
}

export function formatDistance(meters: number) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
