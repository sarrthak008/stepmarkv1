"use client";

import { create } from "zustand";
import { theme, type AccentName, type ThemePreference } from "@/config/theme.config";

export type ThemeState = {
  preference: ThemePreference;
  accent: AccentName;
  reduceMotion: boolean;
  setPreference: (value: ThemePreference) => void;
  setAccent: (value: AccentName) => void;
  setReduceMotion: (value: boolean) => void;
};

export const getStoredTheme = (): ThemePreference => {
  if (typeof document === "undefined") return theme.defaultTheme;
  const match = document.cookie.match(new RegExp(`(?:^|; )${theme.storageKey}=([^;]*)`));
  const value = match?.[1] ?? window.localStorage.getItem(theme.storageKey);
  return value === "light" || value === "dark" || value === "system" ? value : theme.defaultTheme;
};

export const useThemeStore = create<ThemeState>((set) => ({
  preference: theme.defaultTheme,
  accent: "blue",
  reduceMotion: false,
  setPreference: (preference) => set({ preference }),
  setAccent: (accent) => set({ accent }),
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
}));
