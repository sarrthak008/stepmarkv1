"use client";

import { useQuery } from "@tanstack/react-query";
import { defaultAppSettings, type AppSettings } from "@/config/settings.config";

const fetchSettings = async (): Promise<AppSettings> => {
  const response = await fetch("/api/settings");
  if (!response.ok) return defaultAppSettings;
  return (await response.json()) as AppSettings;
};

export const useSettings = () =>
  useQuery({
    queryKey: ["settings", "app"],
    queryFn: fetchSettings,
    initialData: defaultAppSettings,
    staleTime: 5 * 60 * 1000,
  });
