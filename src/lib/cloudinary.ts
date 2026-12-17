import "server-only";

import { v2 as cloudinary } from "cloudinary";
import { media, type UploadFolder } from "@/config/media.config";

const isConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export const isCloudinaryConfigured = (): boolean => isConfigured;

export type UploadedMedia = {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
};

export const uploadToCloudinary = async (
  file: File,
  folder: UploadFolder,
): Promise<UploadedMedia> => {
  if (!isConfigured) throw new Error("Cloudinary is not configured.");
  const bytes = await file.arrayBuffer();
  const dataUri = `data:${file.type};base64,${Buffer.from(bytes).toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: media.folders[folder],
    resource_type: file.type.startsWith("video/") ? "video" : "image",
    overwrite: false,
  });
  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: Number(result.width ?? 0),
    height: Number(result.height ?? 0),
    format: String(result.format ?? ""),
  };
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  if (!isConfigured) return;
  await cloudinary.uploader.destroy(publicId, { invalidate: true });
};
