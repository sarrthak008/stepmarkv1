import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const loadEnvFile = (file: string): Record<string, string> => {
  try {
    const content = readFileSync(resolve(process.cwd(), file), "utf8");
    const values: Record<string, string> = {};
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const separator = line.indexOf("=");
      if (separator === -1) continue;
      const key = line.slice(0, separator).trim();
      let value = line.slice(separator + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      values[key] = value;
    }
    return values;
  } catch {
    return {};
  }
};

const env: Record<string, string | undefined> = {
  ...loadEnvFile(".env.local"),
  ...process.env,
};

const required = (key: string): string => {
  const value = env[key]?.trim();
  if (!value) throw new Error(`Missing ${key}. Add it to .env.local or pass it as an environment variable.`);
  return value;
};

const main = async () => {
  const email = (process.argv[2] ?? env.NEXT_PUBLIC_ADMIN_EMAIL ?? "").trim().toLowerCase();
  if (!email) throw new Error("Pass an admin email: npm run make-admin -- you@example.com");

  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: required("FIREBASE_PROJECT_ID"),
        clientEmail: required("FIREBASE_CLIENT_EMAIL"),
        privateKey: required("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n"),
      }),
    });

  const auth = getAuth(app);
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { admin: true });

  console.log(`Granted admin claim to ${email} (uid: ${user.uid}).`);
  console.log("Deploy firestore.rules and restart the dev server for changes to take effect.");
};

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
