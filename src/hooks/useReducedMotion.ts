"use client";

import { useSyncExternalStore } from "react";
import { useThemeStore } from "@/store/theme.store";

const query = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const getSnapshot = (): boolean => window.matchMedia(query).matches;
const getServerSnapshot = (): boolean => false;

export const useReducedMotion = (): boolean => {
  const setting = useThemeStore((state) => state.reduceMotion);
  const prefersReduced = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return setting || prefersReduced;
};
