import type { NotificationEventId } from "@/config/notifications.config";

export type AppNotification = {
  id: string;
  type: NotificationEventId;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};
