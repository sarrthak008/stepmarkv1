"use client";

import { Toaster } from "sileo";
import { useTheme } from "@/hooks/useTheme";

export const ToastHost = () => {
  const { theme } = useTheme();
  return <Toaster position="top-center" theme={theme} options={{ duration: 4000 }} />;
};
