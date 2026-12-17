export const normalizePhone = (input: string): string => {
  const trimmed = input.trim().replace(/[\s()-]/g, "");
  return trimmed.startsWith("00") ? `+${trimmed.slice(2)}` : trimmed;
};

export const digitsOnly = (input: string): string => input.replace(/\D/g, "");

export const validateIndianMobile = (input: string): boolean =>
  /^[6-9]\d{9}$/.test(digitsOnly(input));

export const validatePhone = (input: string): boolean => {
  const value = normalizePhone(input);
  if (value.startsWith("+")) {
    const digits = digitsOnly(value);
    return digits.length >= 7 && digits.length <= 15;
  }
  return validateIndianMobile(value);
};

export const formatPhoneForTel = (input: string): string =>
  `tel:${normalizePhone(input).replace(/[^\d+]/g, "")}`;
