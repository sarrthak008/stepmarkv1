"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { sileo } from "sileo";
import { media, type UploadFolder } from "@/config/media.config";
import { uploadImageToGallery } from "@/lib/client-upload";
import { deleteMediaItem, getMediaItems, saveMediaItem, type MediaItem } from "@/services/media.service";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";

const folders = Object.keys(media.folders) as UploadFolder[];
const allowedTypes = media.acceptedTypes.filter((type) => type.startsWith("image/")) as Extract<(typeof media.acceptedTypes)[number], `image/${string}`>[];
const maxBytes = 10 * 1024 * 1024;

export default function AdminGalleryPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [folder, setFolder] = useState<UploadFolder>("trips");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      setItems(await getMediaItems());
    } catch (e) {
      sileo.error({ title: "Could not load gallery", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    const invalid = list.find((file) => !allowedTypes.includes(file.type as (typeof allowedTypes)[number]) || file.size > maxBytes);
    if (invalid) {
      sileo.error({ title: "Invalid file", description: "Use images only, up to 10 MB each." });
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setUploading(true);
    try {
      for (const file of list) {
        const url = await uploadImageToGallery(file, folder);
        await saveMediaItem({ url, name: file.name, folder, createdAt: new Date().toISOString() });
      }
      sileo.success({ title: "Uploaded", description: "Images are now available across the admin." });
      await load();
    } catch (e) {
      sileo.error({ title: "Upload failed", description: e instanceof Error ? e.message : "Please try again." });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async (item: MediaItem) => {
    if (!window.confirm(`Remove "${item.name || "this image"}" from the gallery?`)) return;
    try {
      await deleteMediaItem(item.id);
      sileo.success({ title: "Removed from gallery" });
      await load();
    } catch (e) {
      sileo.error({ title: "Could not remove image", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  return (
    <AdminShell
      title="Gallery"
      subtitle="One reusable image library. Pick these images when adding trips, stays or vehicles."
      action={
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <Select label="Upload to" value={folder} onChange={(e) => setFolder(e.target.value as UploadFolder)} options={folders.map((f) => ({ label: f, value: f }))} />
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={allowedTypes.join(",")}
            multiple
            className="sr-only"
            onChange={(e) => void upload(e.target.files)}
          />
          <Button icon="RiUploadLine" loading={uploading} onClick={() => inputRef.current?.click()}>Upload images</Button>
        </div>
      }
    >
      {loading ? (
        <div className="surface-card p-8 text-center text-callout text-label-tertiary">Loading gallery…</div>
      ) : items.length === 0 ? (
        <div className="surface-card flex flex-col items-center gap-3 p-12 text-center">
          <Icon name="RiImageLine" size={32} className="text-label-tertiary" />
          <h2 className="text-headline">Your gallery is empty</h2>
          <p className="max-w-sm text-callout text-label-secondary">Upload images once and reuse them in any trip, stay or vehicle you create.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <div key={item.id} className="surface-card overflow-hidden">
              <div className="relative aspect-[4/3] bg-bg-tertiary">
                <Image src={item.url} alt={item.name || "Gallery image"} fill sizes="(max-width:640px) 50vw, 20vw" className="object-cover" unoptimized />
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-caption font-medium text-label" title={item.name}>{item.name || "Image"}</p>
                  <p className="text-footnote text-label-tertiary">{item.folder}</p>
                </div>
                <button type="button" aria-label="Remove image" onClick={() => void remove(item)} className="grid size-9 shrink-0 place-items-center rounded-md text-label-secondary hover:bg-bg-tertiary">
                  <Icon name="RiDeleteBinLine" size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
