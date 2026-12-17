import type { genderOptions } from "@/lib/validators/schemas";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type BookableKind = "trip" | "stay" | "rental";

export type Gender = (typeof genderOptions)[number];

export type Traveller = {
  name: string;
  age: number;
  gender: Gender;
  mobile: string;
  idType: "aadhaar" | "passport";
  aadhaarEncrypted?: string;
  aadhaarHash?: string;
  aadhaarLast4?: string;
  passportNumber?: string;
  emergencyContact: string;
};

export type Payment = {
  status: "not_required" | "pending" | "paid" | "refunded";
  method?: string;
  amount?: number;
  transactionId?: string;
  paidAt?: string;
};

export type BookingReference = {
  kind: BookableKind;
  id: string;
  name: string;
};

export type Booking = {
  id: string;
  reference: string;
  userId: string | null;
  item: BookingReference;
  batchId?: string;
  startDate?: string;
  seats: number;
  travellers: Traveller[];
  contact: { name: string; mobile: string; email: string };
  total: number;
  status: BookingStatus;
  payment: Payment;
  consentAt: string;
  notes: string[];
  createdAt: string;
  updatedAt: string;
};
