"use client";

import { useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { getFcmToken, onForegroundMessage, requestNotificationPermission } from "@/lib/firebase/messaging";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "@/services/notifications.service";
import type { AppNotification } from "@/types/notification";

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    initialData: [] as AppNotification[],
    staleTime: 30 * 1000,
  });

  const refresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    [queryClient],
  );

  useEffect(() => {
    const unsubscribe = onForegroundMessage((payload) => {
      sileo.info({ title: payload.title, description: payload.body });
      void refresh();
    });
    return unsubscribe;
  }, [refresh]);

  const enablePush = useCallback(async () => {
    const permission = await requestNotificationPermission();
    if (permission !== "granted") return false;
    const token = await getFcmToken();
    if (token) {
      await fetch("/api/fcm-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
    }
    return true;
  }, []);

  const markRead = useCallback(
    async (id: string) => {
      await markNotificationRead(id);
      await refresh();
    },
    [refresh],
  );

  const markAllRead = useCallback(async () => {
    await markAllNotificationsRead(query.data.filter((item) => !item.read).map((item) => item.id));
    await refresh();
  }, [query.data, refresh]);

  return {
    notifications: query.data,
    unreadCount: query.data.filter((item) => !item.read).length,
    isLoading: query.isLoading,
    refresh,
    enablePush,
    markRead,
    markAllRead,
  };
};
