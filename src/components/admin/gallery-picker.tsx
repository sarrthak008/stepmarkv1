"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { sileo } from "sileo";
import { media, type UploadFolder } from "@/config/media.config";
import { uploadImageToGallery } from "@/lib/client-upload";
import { getMediaItems, saveMediaItem, type MediaItem } from "@/services/media.service";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Sheet } from "@/components/ui/sheet";

export const GalleryPicker = ({
  open,
  onClose,
  onSelect,
  folder = "trips",
  multiple = true,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (urls: string[]) => void;
  folder?: UploadFolder;
  multiple?: boolean;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await getMediaItems());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) void Promise.resolve().then(load);
  }, [open]);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const url = await uploadImageToGallery(file, folder);
        await saveMediaItem({ url, name: file.name, folder, createdAt: new Date().toISOString() });
      }
      sileo.success({ title: "Uploaded", description: "Images added to gallery." });
      await load();
    } catch (e) {
      sileo.error({ title: "Upload failed", description: e instanceof Error ? e.message : "Please try again." });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const toggle = (url: string) => {
    setSelected((prev) => {
      if (!multiple) return prev[0] === url ? [] : [url];
      return prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url];
    });
  };

  const confirm = () => {
    onSelect(selected);
    setSelected([]);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Gallery" side="full">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-callout text-label-secondary">Upload images from your device or pick from saved gallery images.</p>
          <div className="flex gap-2">
            <input ref={inputRef} type="file" accept={media.acceptedTypes.filter((t) => t.startsWith("image/")).join(",")} multiple className="sr-only" onChange={(e) => void uploadFiles(e.target.files)} />
            <Button variant="plain" icon="RiUploadLine" loading={uploading} onClick={() => inputRef.current?.click()}>Upload</Button>
            <Button variant="primary" onClick={confirm} disabled={selected.length === 0}>Use selected ({selected.length})</Button>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <p className="text-callout text-label-secondary">Loading gallery…</p>
          ) : items.length === 0 ? (
            <div className="surface-card p-10 text-center">
              <Icon name="RiImageLine" size={28} className="mx-auto text-label-tertiary" />
              <p className="mt-3 text-callout text-label-secondary">No images in gallery yet. Upload from your device to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {items.map((item) => {
                const active = selected.includes(item.url);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggle(item.url)}
                    className={`relative overflow-hidden rounded-md border text-left ${active ? "border-label" : "border-transparent"}`}
                    aria-pressed={active}
                  >
                    <Image src={item.url} alt={item.name || "Gallery image"} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
                    {active && <span className="absolute end-2 top-2 grid size-6 place-items-center rounded-md bg-label text-bg"><Icon name="RiCheckLine" size={14} /></span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
};
