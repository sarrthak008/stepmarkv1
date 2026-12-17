import { collection, doc, getDocs, limit, orderBy, query, updateDoc, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import type { AppNotification } from "@/types/notification";

export const normalizeNotification = (id: string, data: Record<string, unknown>): AppNotification => ({
  id,
  type: (data.type as AppNotification["type"]) ?? "new_enquiry",
  title: String(data.title ?? ""),
  body: String(data.body ?? ""),
  link: (data.link as string | null) ?? null,
  read: Boolean(data.read),
  createdAt: String(data.createdAt ?? ""),
});

export const getNotifications = async (): Promise<AppNotification[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(100)));
    return snapshot.docs.map((item) => normalizeNotification(item.id, item.data() as Record<string, unknown>));
  } catch {
    return [];
  }
};

export const getUnreadNotifications = async (): Promise<AppNotification[]> => {
  const db = getDb();
  if (!db) return [];
  try {
    const snapshot = await getDocs(
      query(
        collection(db, "notifications"),
        where("read", "==", false),
        orderBy("createdAt", "desc"),
        limit(20),
      ),
    );
    return snapshot.docs.map((item) => normalizeNotification(item.id, item.data() as Record<string, unknown>));
  } catch {
    return [];
  }
};

export const markNotificationRead = async (id: string, read = true): Promise<void> => {
  const db = getDb();
  if (!db) return;
  try {
    await updateDoc(doc(db, "notifications", id), { read });
  } catch {
    // A missing permission must never break the UI.
  }
};

export const markAllNotificationsRead = async (ids: string[]): Promise<void> => {
  await Promise.all(ids.map((id) => markNotificationRead(id)));
};
