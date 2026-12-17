"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { sileo } from "sileo";
import type { UploadFolder } from "@/config/media.config";
import { media } from "@/config/media.config";
import { useAuthUser } from "@/hooks/useAuthUser";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export const ImageUpload = ({
  value,
  onChange,
  folder = "trips",
  label = "Upload image",
  multiple = false,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  folder?: UploadFolder;
  label?: string;
  multiple?: boolean;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { getIdToken } = useAuthUser();

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    try {
      const token = await getIdToken();
      for (const file of Array.from(files).slice(0, multiple ? 10 : 1)) {
        if (file.size > media.maxFileBytes) {
          sileo.error({ title: "File too large", description: `${file.name} is over 8 MB.` });
          continue;
        }
        const form = new FormData();
        form.append("file", file);
        form.append("folder", folder);
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: form,
        });
        if (!response.ok) {
          const body = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? "Upload failed.");
        }
        const result = (await response.json()) as { url: string };
        urls.push(result.url);
      }
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
      sileo.success({ title: "Uploaded", description: `${urls.length} file(s) added.` });
    } catch (error) {
      sileo.error({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept={media.acceptedTypes.join(",")}
        multiple={multiple}
        onChange={(event) => void upload(event.target.files)}
        className="sr-only"
        aria-label={label}
        id={`upload-${folder}`}
      />
      <Button
        variant="plain"
        icon="RiUploadLine"
        loading={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((url, index) => (
            <div key={`${url}-${index}`} className="relative overflow-hidden rounded-md bg-bg-tertiary">
              <Image
                src={url}
                alt={`Uploaded image ${index + 1}`}
                width={400}
                height={300}
                className="aspect-[4/3] w-full object-cover"
              />
              <button
                type="button"
                aria-label={`Remove image ${index + 1}`}
                onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
                className="absolute end-2 top-2 grid size-8 place-items-center rounded-md bg-overlay text-white"
              >
                <Icon name="RiCloseLine" size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
