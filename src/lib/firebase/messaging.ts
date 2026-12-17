"use client";

import { getMessaging, getToken, onMessage, type MessagePayload } from "firebase/messaging";
import { getFirebaseApp, isFirebaseConfigured } from "./client";

export type ForegroundNotification = {
  title: string;
  body: string;
  link?: string;
};

export const requestNotificationPermission = async (): Promise<NotificationPermission | null> => {
  if (typeof window === "undefined" || !("Notification" in window)) return null;
  if (Notification.permission !== "default") return Notification.permission;
  return Notification.requestPermission();
};

export const getFcmToken = async (): Promise<string | null> => {
  const app = getFirebaseApp();
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!app || !vapidKey || typeof window === "undefined") return null;
  if (!("serviceWorker" in navigator)) return null;
  try {
    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const messaging = getMessaging(app);
    return await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
  } catch {
    return null;
  }
};

export const onForegroundMessage = (handler: (payload: ForegroundNotification) => void): (() => void) => {
  const app = getFirebaseApp();
  if (!app || !isFirebaseConfigured || typeof window === "undefined") return () => undefined;
  const messaging = getMessaging(app);
  return onMessage(messaging, (payload: MessagePayload) => {
    handler({
      title: payload.notification?.title ?? "StepMark",
      body: payload.notification?.body ?? "You have a new notification.",
      link: payload.data?.link,
    });
  });
};
