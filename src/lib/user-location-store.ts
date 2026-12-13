import { useSyncExternalStore } from "react";

export type UserLocation = {
  lat: number;
  lon: number;
};

let location: UserLocation | null = null;
const listeners = new Set<() => void>();

export function getUserLocation() {
  return location;
}

export function setUserLocation(coords: UserLocation) {
  location = coords;
  for (const listener of listeners) listener();
}

export function subscribeUserLocation(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Coordinates most recently reported by the map's find-my-location
 * (GeolocateControl) button, so position obtained there is shared with
 * the stop search even if the earlier permission prompt was blocked.
 */
export function useMapUserLocation(): UserLocation | null {
  return useSyncExternalStore(subscribeUserLocation, getUserLocation);
}
