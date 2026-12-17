"use client";

import { useSyncExternalStore } from "react";

const subscribe = (): (() => void) => () => undefined;
const getSnapshot = (): boolean => true;
const getServerSnapshot = (): boolean => false;

export const useIsMounted = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
