export type ValidationResult = {
  valid: boolean;
  error?: string;
};

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
] as const;

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 6, 1, 4, 0, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
] as const;

export const normalizeAadhaar = (input: string): string =>
  input.replace(/[\s-]/g, "");

export const formatAadhaarInput = (input: string): string => {
  const digits = normalizeAadhaar(input).replace(/\D/g, "").slice(0, 12);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
};

export const passesVerhoeff = (digits: string): boolean => {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  const reversed = digits.split("").reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    const digit = Number(reversed[i]);
    const row = VERHOEFF_P[i % 8];
    if (!row) return false;
    sum = VERHOEFF_D[sum]?.[row[digit] ?? 0] ?? 0;
  }
  return sum === 0;
};

const isSimpleSequence = (digits: string): boolean => {
  const values = digits.split("").map(Number);
  const allSame = values.every((value) => value === values[0]);
  const ascending = values.every((value, index) => index === 0 || value === values[index - 1]! + 1);
  const descending = values.every((value, index) => index === 0 || value === values[index - 1]! - 1);
  const twoDigitRepeat = values.every(
    (value, index) => index < 2 || value === values[index - 2]!,
  );
  return allSame || ascending || descending || twoDigitRepeat;
};

export const validateAadhaar = (input: string): ValidationResult => {
  const digits = normalizeAadhaar(input);
  if (!digits) return { valid: false, error: "Enter your Aadhaar number." };
  if (!/^\d+$/.test(digits)) {
    return { valid: false, error: "Use digits only (spaces and hyphens are allowed)." };
  }
  if (digits.length !== 12) {
    return { valid: false, error: "Aadhaar number must be exactly 12 digits." };
  }
  if (!/[2-9]/.test(digits.charAt(0))) {
    return { valid: false, error: "Aadhaar number cannot start with 0 or 1." };
  }
  if (isSimpleSequence(digits)) {
    return { valid: false, error: "This number looks like a simple sequence. Please check it." };
  }
  if (!passesVerhoeff(digits)) {
    return { valid: false, error: "The Aadhaar checksum does not match. Please check the digits." };
  }
  return { valid: true };
};

export const validatePassport = (input: string): ValidationResult => {
  const value = input.trim().toUpperCase();
  if (!value) return { valid: false, error: "Enter your passport number." };
  if (!/^[A-Z]{1,3}\d{6,8}$/.test(value)) {
    return { valid: false, error: "Use 1–3 letters followed by 6–8 digits." };
  }
  return { valid: true };
};
