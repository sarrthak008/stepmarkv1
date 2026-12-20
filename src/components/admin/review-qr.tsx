"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { sileo } from "sileo";
import { Icon } from "@/components/ui/icon";

export const ReviewQr = ({ slug, size = 88 }: { slug: string; size?: number }) => {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOrigin(window.location.origin));
    return () => cancelAnimationFrame(frame);
  }, []);

  const url = origin ? `${origin}/review/${slug}` : "";

  if (!url) return <div className="h-[88px] w-[88px] rounded-md bg-bg-tertiary" aria-hidden />;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="rounded-md border border-separator bg-white p-1.5">
        <QRCodeSVG
          value={url}
          size={size}
          level="M"
          bgColor="#ffffff"
          fgColor="#000000"
          marginSize={0}
          title={`Review link for ${slug}`}
        />
      </div>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(url).then(
            () => sileo.success({ title: "Review link copied" }),
            () => sileo.error({ title: "Could not copy link" }),
          );
        }}
        className="flex items-center gap-1 text-[11px] text-label-secondary hover:text-label"
        title={url}
      >
        <Icon name="RiFileCopyLine" size={13} />
        Copy link
      </button>
    </div>
  );
};
