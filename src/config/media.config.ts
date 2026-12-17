export const media = {
  provider: "cloudinary" as const,
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
  folders: {
    trips: "stepmark/trips",
    stays: "stepmark/stays",
    rentals: "stepmark/rentals",
    reviews: "stepmark/reviews",
    brand: "stepmark/brand",
    itinerary: "stepmark/itinerary",
  },
  maxFileBytes: 8 * 1024 * 1024,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4"] as const,
  transformations: {
    card: "c_fill,g_auto,w_1200,h_900,q_auto,f_auto",
    hero: "c_fill,g_auto,w_1920,h_1080,q_auto,f_auto",
    thumbnail: "c_fill,g_auto,w_320,h_240,q_auto,f_auto",
  },
} as const;

export type UploadFolder = keyof typeof media.folders;

export const cloudinaryUrl = (
  publicId: string,
  transformation: keyof typeof media.transformations = "card",
): string =>
  `https://res.cloudinary.com/${media.cloudName}/image/upload/${media.transformations[transformation]}/${publicId}`;
