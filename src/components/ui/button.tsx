import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "plain" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-label text-bg border border-label hover:bg-label/90",
  secondary: "bg-bg text-label border border-separator hover:bg-bg-secondary",
  tertiary: "bg-transparent text-label px-2 hover:bg-bg-secondary",
  plain: "bg-bg-secondary text-label border border-separator hover:bg-bg-tertiary",
  destructive: "bg-bg text-danger border border-danger/30 hover:bg-danger/5",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px] rounded-md",
  md: "h-9 px-4 text-[14px] rounded-md",
  lg: "h-10 px-5 text-[14px] rounded-md",
};

export const buttonStyles = ({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string =>
  cn(
    "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap",
    "transition-colors duration-150 ease-out",
    "active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-label focus-visible:ring-offset-1",
    "disabled:pointer-events-none disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    className,
  );

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconRight?: string;
  loading?: boolean;
  children?: ReactNode;
};

export const Button = ({
  variant,
  size,
  icon,
  iconRight,
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={buttonStyles({ variant, size, className })}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...props}
  >
    {loading ? (
      <span className="size-4 animate-spin rounded-md border-2 border-current border-t-transparent" />
    ) : icon ? (
      <Icon name={icon} size={18} />
    ) : null}
    {children}
    {iconRight && !loading ? <Icon name={iconRight} size={18} className="transition-transform group-hover:translate-x-1" /> : null}
  </button>
);

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconRight?: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  target?: string;
  rel?: string;
};

export const ButtonLink = ({
  href,
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  ...props
}: ButtonLinkProps) => (
  <Link href={href} className={cn(buttonStyles({ variant, size, className }), "group")} {...props}>
    {icon && <Icon name={icon} size={18} />}
    {children}
    {iconRight && <Icon name={iconRight} size={18} className="transition-transform group-hover:translate-x-1" />}
  </Link>
);
