"use client";

import { useSyncExternalStore } from "react";

// The server snapshot stays false until React has attached client event handlers.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useHydrated() {
  return useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
}
