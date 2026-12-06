"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const mounted = () => true;
const server = () => false;

export function useHydrated() {
  return useSyncExternalStore(subscribe, mounted, server);
}
