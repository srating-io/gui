/// <reference types="google.maps" />

/**
 * @deprecated Only the deprecated `_TravelMap` loads the google maps javascript api; the travel map
 * is MapLibre now. The free embed iframes do not need this.
 */

declare global {
  interface Window {
    gm_authFailure?: () => void;
    __sratingGoogleMapsReady?: () => void;
  }
}

const CALLBACK = '__sratingGoogleMapsReady';

let loading: Promise<void> | null = null;
let authFailed = false;
const authFailureListeners = new Set<() => void>();

/**
 * Loads the Maps JavaScript API once per page. A load itself is not billed, only creating a map,
 * so callers claim a load from map_usage right before `new Map()`, not before this.
 */
const load = (key: string): Promise<void> => {
  if (loading) {
    return loading;
  }

  loading = new Promise<void>((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('google maps only loads in the browser'));
      return;
    }

    window[CALLBACK] = () => resolve();

    // google calls this for a bad key, a referrer the key does not allow, or billing turned off
    window.gm_authFailure = () => {
      authFailed = true;
      authFailureListeners.forEach((listener) => listener());
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=${CALLBACK}`;
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error('google maps failed to load'));
    };
    document.head.appendChild(script);
  });

  return loading;
};

/**
 * Called when google rejects the key after the map was made, so the caller can swap in its fallback.
 * Returns the unsubscribe.
 */
const onAuthFailure = (listener: () => void): (() => void) => {
  if (authFailed) {
    listener();
  }
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
};

export default { load, onAuthFailure };
