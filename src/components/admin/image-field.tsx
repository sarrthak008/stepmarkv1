"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { GalleryPicker } from "./gallery-picker";
import type { UploadFolder } from "@/config/media.config";

export const ImageField = ({
  label,
  value,
  onChange,
  folder = "trips",
  multiple = true,
}: {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  folder?: UploadFolder;
  multiple?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-caption font-medium text-label-secondary">{label}</p>
        <Button variant="plain" size="sm" icon="RiImageLine" onClick={() => setOpen(true)}>
          {multiple ? "Add images" : "Choose image"}
        </Button>
      </div>
      {value.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((url, index) => (
            <div key={`${url}-${index}`} className="relative overflow-hidden rounded-md bg-bg-tertiary">
              <Image src={url} alt={`Selected image ${index + 1}`} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
              <button
                type="button"
                aria-label={`Remove image ${index + 1}`}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="absolute end-2 top-2 grid size-8 place-items-center rounded-md bg-overlay text-white"
              >
                <Icon name="RiCloseLine" size={16} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-separator p-5 text-caption text-label-tertiary">
          No images selected.
        </div>
      )}
      <GalleryPicker
        open={open}
        onClose={() => setOpen(false)}
        folder={folder}
        multiple={multiple}
        onSelect={(urls) => onChange(multiple ? Array.from(new Set([...value, ...urls])) : urls.slice(0, 1))}
      />
    </div>
  );
};
