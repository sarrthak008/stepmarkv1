"use client";

import { useEffect, type ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";
import { useTheme } from "@/hooks/useTheme";
import { useThemeStore } from "@/store/theme.store";

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const { data: settings } = useSettings();
  const { mounted } = useTheme();

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.dataset.density = settings.appearance.density;
    root.dataset.fontSize = settings.appearance.fontSize;
    useThemeStore.getState().setReduceMotion(settings.appearance.reduceMotion);
  }, [mounted, settings.appearance.density, settings.appearance.fontSize, settings.appearance.reduceMotion]);

  return children;
};
