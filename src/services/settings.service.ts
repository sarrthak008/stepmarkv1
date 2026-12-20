import "server-only";

import { doc, getDoc, setDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { defaultAppSettings, type AppSettings } from "@/config/settings.config";

export const getAppSettings = async (): Promise<AppSettings> => {
  const db = getDb();
  if (!db) return defaultAppSettings;
  try {
    const snapshot = await getDoc(doc(db, "settings", "app"));
    if (!snapshot.exists()) return defaultAppSettings;
    const stored = snapshot.data() as Partial<AppSettings>;
    return {
      ...defaultAppSettings,
      ...stored,
      appearance: { ...defaultAppSettings.appearance, ...stored.appearance },
      branding: { ...defaultAppSettings.branding, ...stored.branding },
      tripTypes: { ...defaultAppSettings.tripTypes, ...stored.tripTypes },
      notifications: {
        ...defaultAppSettings.notifications,
        ...stored.notifications,
        quietHours: {
          ...defaultAppSettings.notifications.quietHours,
          ...stored.notifications?.quietHours,
        },
        events: { ...defaultAppSettings.notifications.events, ...stored.notifications?.events },
      },
      contact: { ...defaultAppSettings.contact, ...stored.contact },
      search: { ...defaultAppSettings.search, ...stored.search },
      bookingRules: { ...defaultAppSettings.bookingRules, ...stored.bookingRules },
      reviews: { ...defaultAppSettings.reviews, ...stored.reviews },
      seo: { ...defaultAppSettings.seo, ...stored.seo },
      homepage: {
        ...defaultAppSettings.homepage,
        ...stored.homepage,
        sections: { ...defaultAppSettings.homepage.sections, ...stored.homepage?.sections },
      },
      team: { ...defaultAppSettings.team, ...stored.team },
      data: { ...defaultAppSettings.data, ...stored.data },
    };
  } catch {
    return defaultAppSettings;
  }
};

export const saveAppSettings = async (settings: AppSettings): Promise<void> => {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(doc(db, "settings", "app"), settings, { merge: true });
};
