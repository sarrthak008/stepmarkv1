"use client";

import { forwardRef, useId, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type FieldWrapperProps = {
  label?: string;
  error?: string;
  helper?: string;
  htmlFor: string;
  children: React.ReactNode;
};

const FieldWrapper = ({ label, error, helper, htmlFor, children }: FieldWrapperProps) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-label">
        {label}
      </label>
    )}
    {children}
    {(error || helper) && (
      <p
        id={`${htmlFor}-message`}
        role={error ? "alert" : undefined}
        aria-live="polite"
        className={cn("text-[12px] leading-4", error ? "text-danger" : "text-label-tertiary")}
      >
        {error ?? helper}
      </p>
    )}
  </div>
);

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  helper?: string;
  icon?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helper, icon, className, id, ...props }, ref) => {
    const generated = useId();
    const inputId = id ?? generated;
    return (
      <FieldWrapper label={label} error={error} helper={helper} htmlFor={inputId}>
        <div className="relative">
          {icon && (
            <Icon
              name={icon}
              size={16}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-label-tertiary"
            />
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error || helper ? `${inputId}-message` : undefined}
            className={cn("input-base", icon && "ps-9", error && "border-danger focus-visible:ring-danger", className)}
            {...props}
          />
        </div>
      </FieldWrapper>
    );
  },
);
Input.displayName = "Input";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  helper?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helper, className, id, rows = 4, ...props }, ref) => {
    const generated = useId();
    const fieldId = id ?? generated;
    return (
      <FieldWrapper label={label} error={error} helper={helper} htmlFor={fieldId}>
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helper ? `${fieldId}-message` : undefined}
          className={cn("input-base min-h-[84px] resize-y py-2", error && "border-danger focus-visible:ring-danger", className)}
          {...props}
        />
      </FieldWrapper>
    );
  },
);
Textarea.displayName = "Textarea";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  helper?: string;
  options: { label: string; value: string }[];
  placeholder?: string;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helper, options, placeholder, className, id, ...props }, ref) => {
    const generated = useId();
    const fieldId = id ?? generated;
    return (
      <FieldWrapper label={label} error={error} helper={helper} htmlFor={fieldId}>
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            aria-describedby={error || helper ? `${fieldId}-message` : undefined}
            className={cn("input-base appearance-none pe-9", error && "border-danger focus-visible:ring-danger", className)}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Icon name="RiArrowDownSLine" size={16} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-label-tertiary" />
        </div>
      </FieldWrapper>
    );
  },
);
Select.displayName = "Select";

export const Checkbox = ({
  label,
  checked,
  onChange,
  error,
  id,
}: {
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  id?: string;
}) => {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="flex cursor-pointer items-start gap-2.5 text-[14px] text-label">
        <input
          id={fieldId}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
        />
        <span className="leading-5">{label}</span>
      </label>
      {error && (
        <p role="alert" className="ps-6 text-[12px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
