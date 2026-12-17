import { media, type UploadFolder } from "@/config/media.config";

// Browser-side upload using an unsigned Cloudinary upload preset.
// Uploaded images are also indexed in Firestore so they can be reused from the gallery.
export const uploadImageToGallery = async (file: File, folder: UploadFolder): Promise<string> => {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) throw new Error("Cloudinary upload preset is not configured.");
  if (!media.acceptedTypes.includes(file.type as (typeof media.acceptedTypes)[number])) {
    throw new Error("Unsupported file type.");
  }
  if (file.size > media.maxFileBytes) throw new Error(`${file.name} is over 8 MB.`);

  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", preset);
  form.append("folder", media.folders[folder]);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: form,
  });
  const body = (await response.json()) as { secure_url?: string; error?: { message?: string } };
  if (!response.ok || !body.secure_url) {
    throw new Error(body.error?.message || "Upload failed. Please try again.");
  }
  return body.secure_url;
};
