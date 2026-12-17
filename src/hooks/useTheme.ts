"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { accents, theme, type AccentName, type ResolvedTheme, type ThemePreference } from "@/config/theme.config";
import { useIsMounted } from "@/hooks/useIsMounted";
import { getStoredTheme, useThemeStore } from "@/store/theme.store";

const resolveTheme = (preference: ThemePreference, systemDark: boolean): ResolvedTheme => {
  if (preference === "system") return systemDark ? "dark" : "light";
  return preference === "dark" ? "dark" : "light";
};

const persist = (preference: ThemePreference, accent: AccentName): void => {
  window.localStorage.setItem(theme.storageKey, preference);
  window.localStorage.setItem(theme.accentKey, accent);
  document.cookie = `${theme.storageKey}=${preference}; path=/; max-age=31536000; samesite=lax`;
};

const apply = (preference: ThemePreference, accent: AccentName): void => {
  const resolved = resolveTheme(preference, window.matchMedia("(prefers-color-scheme: dark)").matches);
  const palette = accents[accent][resolved];
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.accent = accent;
  root.style.setProperty("--accent", palette.accent);
  root.style.setProperty("--accent-hover", palette.hover);
  root.style.setProperty("--accent-pressed", palette.pressed);
  root.style.setProperty("--accent-soft", palette.soft);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme.metaThemeColor[resolved]);
};

const subscribeSystemTheme = (onChange: () => void): (() => void) => {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const getSystemDark = (): boolean =>
  window.matchMedia("(prefers-color-scheme: dark)").matches;

const getServerSystemDark = (): boolean => false;

export const useTheme = () => {
  const { preference, accent, setPreference, setAccent } = useThemeStore();
  const mounted = useIsMounted();
  const systemDark = useSyncExternalStore(subscribeSystemTheme, getSystemDark, getServerSystemDark);
  const resolved = resolveTheme(preference, systemDark);

  useEffect(() => {
    if (!mounted) return;
    const savedAccent = window.localStorage.getItem(theme.accentKey);
    setPreference(getStoredTheme());
    setAccent(savedAccent && savedAccent in accents ? (savedAccent as AccentName) : "blue");
  }, [mounted, setAccent, setPreference]);

  useEffect(() => {
    if (!mounted) return;
    apply(preference, accent);
  }, [accent, mounted, preference, resolved]);

  const chooseTheme = useCallback(
    (value: ThemePreference) => {
      setPreference(value);
      persist(value, accent);
    },
    [accent, setPreference],
  );

  const chooseAccent = useCallback(
    (value: AccentName) => {
      setAccent(value);
      persist(preference, value);
    },
    [preference, setAccent],
  );

  return {
    theme: resolved,
    preference,
    accent,
    mounted,
    setTheme: chooseTheme,
    setAccent: chooseAccent,
  };
};
