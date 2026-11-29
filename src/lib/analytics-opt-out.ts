import { useSyncExternalStore } from "react";

/**
 * Opt-out from audience measurement.
 *
 * The Umami tracker checks this localStorage key itself before sending
 * anything, so setting it is enough to stop page views and events. Kept out of
 * the preferences store on purpose: "Delete data" in the settings must not
 * silently turn measurement back on.
 *
 * Offering this opt-out is one of the conditions under which the CNIL exempts
 * audience measurement from consent (see the legal page).
 */
export const ANALYTICS_OPT_OUT_KEY = "umami.disabled";

const listeners = new Set<() => void>();

export function isAnalyticsOptedOut(): boolean {
  try {
    return window.localStorage.getItem(ANALYTICS_OPT_OUT_KEY) !== null;
  } catch {
    return false;
  }
}

export function setAnalyticsOptOut(optedOut: boolean): void {
  try {
    if (optedOut) {
      window.localStorage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    } else {
      window.localStorage.removeItem(ANALYTICS_OPT_OUT_KEY);
    }
  } catch {
    // Storage blocked (private mode, site data disabled): nothing to persist.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps other open tabs in sync.
  const onStorage = (event: StorageEvent) => {
    if (event.key === ANALYTICS_OPT_OUT_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Whether this browser has opted out. Always false during server rendering. */
export function useAnalyticsOptOut(): boolean {
  return useSyncExternalStore(subscribe, isAnalyticsOptedOut, () => false);
}
