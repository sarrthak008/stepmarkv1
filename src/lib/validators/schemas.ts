import { z } from "zod";
import { validateAadhaar, validatePassport } from "./aadhaar";
import { validatePhone } from "./phone";

export const touristTypes = ["indian", "international"] as const;
export const interestedOptions = ["trip", "stay", "rental", "custom"] as const;
export const genderOptions = ["male", "female", "other"] as const;

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  mobile: z.string().refine(validatePhone, "Enter a valid mobile number."),
  email: z.email("Enter a valid email address."),
  touristType: z.enum(touristTypes),
  interestedIn: z.enum(interestedOptions),
  interestedId: z.string().max(120).optional(),
  interestedLabel: z.string().trim().max(160).optional(),
  aadhaarNumber: z.string().trim().max(14).optional(),
  preferredLocation: z.string().trim().max(160).optional(),
  checkIn: z.string().max(40).optional(),
  checkOut: z.string().max(40).optional(),
  adults: z.coerce.number().int().min(1).max(50),
  children: z.coerce.number().int().min(0).max(50).default(0),
  rooms: z.coerce.number().int().min(0).max(30).default(0),
  activities: z.string().trim().max(500).optional(),
  foodPreference: z.string().trim().max(120).optional(),
  transportRequired: z.boolean().default(false),
  budgetPerPerson: z.coerce.number().int().min(0).max(10000000).optional(),
  specialRequirements: z.string().trim().max(1000).optional(),
  honeypot: z.string().max(0, "Spam detected.").optional(),
  submissionId: z.string().trim().regex(/^[A-Za-z0-9_-]{8,64}$/).optional(),
}).superRefine((value, ctx) => {
  const aadhaar = value.aadhaarNumber?.trim();
  if (value.touristType === "indian" || aadhaar) {
    const result = validateAadhaar(aadhaar ?? "");
    if (!result.valid) {
      ctx.addIssue({
        code: "custom",
        path: ["aadhaarNumber"],
        message: result.error ?? "Enter a valid Aadhaar number.",
      });
    }
  }
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const travellerSchema = z.object({
  name: z.string().trim().min(2, "Enter the traveller's full name.").max(100),
  age: z.coerce.number().int().min(1, "Age must be at least 1.").max(120),
  gender: z.enum(genderOptions),
  mobile: z.string().refine(validatePhone, "Enter a valid mobile number."),
  idType: z.enum(["aadhaar", "passport"]),
  idNumber: z.string().trim().min(4, "Enter an ID number.").max(30),
  emergencyContact: z.string().refine(validatePhone, "Enter a valid emergency contact."),
  consent: z.literal(true, {
    error: "Consent is required to store ID details securely.",
  }),
});

export const bookingSchema = z.object({
  tripId: z.string().min(1),
  batchId: z.string().optional(),
  seats: z.coerce.number().int().min(1, "Book at least one seat.").max(10),
  travellers: z.array(travellerSchema).min(1),
  contact: z.object({
    name: z.string().trim().min(2),
    mobile: z.string().refine(validatePhone),
    email: z.email(),
  }),
  honeypot: z.string().max(0).optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Add a short title.").max(120),
  text: z.string().trim().min(10, "Tell us a little more about your trip.").max(2000),
  tripId: z.string().optional(),
  tripSlug: z.string().max(160).optional(),
  bookingReference: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  photoUrl: z.string().max(500).optional(),
  submissionId: z.string().trim().regex(/^[A-Za-z0-9_-]{8,64}$/).optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

export const tripEditorSchema = z.object({
  title: z.string().trim().min(3),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  typeId: z.string().min(1),
  subTypeId: z.string().min(1),
  summary: z.string().trim().min(20).max(500),
  price: z.coerce.number().int().min(0),
  seatsTotal: z.coerce.number().int().min(0),
  status: z.enum(["draft", "published", "scheduled"]),
});

export const stayEditorSchema = z.object({
  name: z.string().trim().min(3),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  category: z.string().min(1),
  location: z.string().trim().min(2),
  status: z.enum(["draft", "published"]),
});

export const rentalEditorSchema = z.object({
  name: z.string().trim().min(3),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  category: z.string().min(1),
  seats: z.coerce.number().int().min(1),
  status: z.enum(["draft", "published"]),
});

export const validateTravellerId = (
  idType: "aadhaar" | "passport",
  idNumber: string,
): { valid: boolean; error?: string } =>
  idType === "aadhaar" ? validateAadhaar(idNumber) : validatePassport(idNumber);
