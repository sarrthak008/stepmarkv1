import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "stepmark_dev";

const secret = () =>
  process.env.DEVELOPER_PANEL_PASSWORD || process.env.AADHAAR_HMAC_KEY || "stepmark-dev";

export const isDevPasswordConfigured = () => Boolean(process.env.DEVELOPER_PANEL_PASSWORD);

export const devPasswordMatches = (password: string) => {
  const expected = process.env.DEVELOPER_PANEL_PASSWORD ?? "";
  if (!expected || !password) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
};

const tokenFor = (password: string) =>
  createHmac("sha256", secret()).update(`dev:${password}`).digest("hex");

export const getDevSessionToken = () => tokenFor(process.env.DEVELOPER_PANEL_PASSWORD ?? "");

export const isDevAuthed = async () => {
  if (!isDevPasswordConfigured()) return false;
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE)?.value ?? "";
  const expected = getDevSessionToken();
  if (!value || value.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
  } catch {
    return false;
  }
};

export const setDevCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE, getDevSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
};

export const clearDevCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
};

export const devCookieName = COOKIE;
