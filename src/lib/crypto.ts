import "server-only";

import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const VERSION = "v1";
const IV_BYTES = 12;

const encryptionKey = (): Buffer => {
  const raw = process.env.AADHAAR_ENC_KEY ?? "";
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("AADHAAR_ENC_KEY must be a base64-encoded 32-byte key.");
  }
  return key;
};

const hmacKey = (): Buffer => {
  const raw = process.env.AADHAAR_HMAC_KEY ?? "";
  const key = Buffer.from(raw, "base64");
  if (key.length < 16) {
    throw new Error("AADHAAR_HMAC_KEY must be a base64-encoded key of at least 16 bytes.");
  }
  return key;
};

export const isEncryptionConfigured = (): boolean => {
  try {
    encryptionKey();
    hmacKey();
    return true;
  } catch {
    return false;
  }
};

export type EncryptedId = {
  aadhaarEncrypted: string;
  aadhaarHash: string;
  aadhaarLast4: string;
};

export const hashId = (digits: string): string =>
  createHmac("sha256", hmacKey()).update(digits).digest("hex");

export const encryptId = (digits: string): EncryptedId => {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(digits, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    aadhaarEncrypted: [
      VERSION,
      iv.toString("base64"),
      tag.toString("base64"),
      encrypted.toString("base64"),
    ].join(":"),
    aadhaarHash: hashId(digits),
    aadhaarLast4: digits.slice(-4),
  };
};

export const decryptId = (payload: string): string | null => {
  const [version, ivPart, tagPart, dataPart] = payload.split(":");
  if (version !== VERSION || !ivPart || !tagPart || !dataPart) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivPart, "base64"));
    decipher.setAuthTag(Buffer.from(tagPart, "base64"));
    return Buffer.concat([
      decipher.update(Buffer.from(dataPart, "base64")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
};

export const verifyIdHash = (digits: string, expectedHash: string): boolean => {
  const actual = Buffer.from(hashId(digits), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};
