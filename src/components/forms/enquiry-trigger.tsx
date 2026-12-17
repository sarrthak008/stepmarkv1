"use client";

import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { useUiStore, type EnquiryContext } from "@/store/ui.store";

export const EnquiryTrigger = ({
  children,
  context,
  variant,
  size,
  className,
  icon,
  iconRight,
}: {
  children: React.ReactNode;
  context?: EnquiryContext;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  icon?: string;
  iconRight?: string;
}) => {
  const openEnquiry = useUiStore((state) => state.openEnquiry);
  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      icon={icon}
      iconRight={iconRight}
      onClick={() => openEnquiry(context)}
    >
      {children}
    </Button>
  );
};

export const EnquiryLink = ({
  children,
  context,
}: {
  children: React.ReactNode;
  context?: EnquiryContext;
}) => {
  const openEnquiry = useUiStore((state) => state.openEnquiry);
  return (
    <button
      type="button"
      onClick={() => openEnquiry(context)}
      className="text-callout font-semibold text-label hover:underline"
    >
      {children}
    </button>
  );
};
