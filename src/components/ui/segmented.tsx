"use client";

import { cn } from "@/lib/utils";

export type SegmentOption = { label: string; value: string };

export const Segmented = ({
  options,
  value,
  onChange,
  label,
  size = "md",
  className,
}: {
  options: SegmentOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  size?: "sm" | "md";
  className?: string;
}) => {
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === value));
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "relative inline-flex rounded-md bg-bg-tertiary p-1",
        size === "sm" ? "text-footnote" : "text-callout",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-y-1 start-1 rounded-sm bg-surface shadow-1 transition-transform duration-300 ease-emphasized"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "relative z-10 min-h-8 flex-1 whitespace-nowrap px-3 text-[13px] font-medium transition-colors",
            value === option.value ? "text-label" : "text-label-secondary",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
