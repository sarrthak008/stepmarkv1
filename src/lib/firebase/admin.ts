import "server-only";

import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import type { Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let app: App | null = null;

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

export const isAdminConfigured = (): boolean =>
  Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && privateKey);

const getAdminApp = (): App | null => {
  if (!isAdminConfigured()) return null;
  if (app) return app;
  app =
    getApps().find((item) => item.name === "stepmark-admin") ??
    initializeApp(
      {
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID as string,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL as string,
          privateKey: privateKey as string,
        }),
      },
      "stepmark-admin",
    );
  return app;
};

export const getAdminDb = (): Firestore | null => {
  const adminApp = getAdminApp();
  return adminApp ? getFirestore(adminApp) : null;
};

export const getAdminAuth = async (): Promise<Auth | null> => {
  const adminApp = getAdminApp();
  if (!adminApp) return null;
  const { getAuth } = await import("firebase-admin/auth");
  return getAuth(adminApp);
};