"use client";

import { cn } from "@/lib/utils";

export const Toggle = ({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      "relative h-[31px] w-[51px] shrink-0 rounded-md transition-colors duration-200",
      checked ? "bg-success" : "bg-fill",
    )}
  >
    <span
      className={cn(
        "absolute top-[2px] start-[2px] size-[27px] rounded-md bg-white shadow-1",
        "transition-transform duration-200 ease-emphasized",
        checked && "translate-x-5",
      )}
    />
  </button>
);
