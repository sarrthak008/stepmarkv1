"use client";

import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand.config";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

export const Logo = ({ className }: { className?: string }) => {
  const { theme } = useTheme();
  return (
    <Link href="/" aria-label={`${brand.name} home`} className={cn("flex items-center", className)}>
      <Image
        src={theme === "dark" ? brand.logo.dark : brand.logo.light}
        alt={brand.logo.alt}
        width={148}
        height={36}
        className="h-9 w-auto"
      />
    </Link>
  );
};
