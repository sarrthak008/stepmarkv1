"use client";

import { useEffect, useRef } from "react";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";
import { useWishlistStore } from "@/store/wishlist.store";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export const WishlistButton = ({ id, title }: { id: string; title: string }) => {
  const { ids, toggle } = useWishlistStore();
  const saved = ids.includes(id);
  const ref = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!saved || reducedMotion || !ref.current) return;
    const tween = gsap.fromTo(
      ref.current,
      { scale: 0.8 },
      { scale: 1, duration: motion.duration.base, ease: motion.ease.spring },
    );
    return () => {
      tween.kill();
    };
  }, [reducedMotion, saved]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault();
        toggle(id);
      }}
      className={cn(
        "grid size-10 place-items-center rounded-md bg-[var(--nav-bg)] text-label shadow-1 backdrop-blur transition-colors",
        saved && "text-danger",
      )}
    >
      <Icon name={saved ? "RiHeart3Fill" : "RiHeart3Line"} size={20} />
    </button>
  );
};
