"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}
function snapshot() { return window.matchMedia(query).matches; }
function serverSnapshot() { return true; }

// The server and first hydrated frame use the same calm fallback. Subscribe to
// the real browser preference after hydration, including changes while open.
export function useMotionPreference() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
