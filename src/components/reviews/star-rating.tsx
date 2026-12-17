"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export const StarRating = ({
  value,
  onChange,
  size = 32,
  label = "Rating",
  readOnly = false,
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  label?: string;
  readOnly?: boolean;
}) => {
  const [hover, setHover] = useState(0);
  const starRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reducedMotion = useReducedMotion();
  const active = hover || value;

  useEffect(() => {
    if (reducedMotion || readOnly) return;
    const tweens = starRefs.current.slice(0, value).map((star) => {
      if (!star) return null;
      return gsap.fromTo(
        star,
        { scale: 1 },
        { scale: 1.25, duration: motion.duration.fast, yoyo: true, repeat: 1, ease: motion.ease.spring },
      );
    });
    return () => tweens.forEach((tween) => tween?.kill());
  }, [readOnly, reducedMotion, value]);

  return (
    <div
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`${label}: ${value} out of 5`}
      className="flex items-center gap-1"
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= active;
        if (readOnly) {
          return (
            <Icon
              key={star}
              name={filled ? "RiStarFill" : "RiStarLine"}
              size={size}
              className={filled ? "text-star" : "text-fill"}
            />
          );
        }
        return (
          <button
            key={star}
            ref={(element) => {
              starRefs.current[star - 1] = element;
            }}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            onMouseEnter={() => setHover(star)}
            onFocus={() => setHover(star)}
            onBlur={() => setHover(0)}
            onClick={() => onChange?.(star)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                event.preventDefault();
                onChange?.(Math.min(5, value + 1));
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                event.preventDefault();
                onChange?.(Math.max(1, value - 1));
              }
            }}
            className={cn("rounded-sm p-1", filled ? "text-star" : "text-fill")}
          >
            <Icon name={filled ? "RiStarFill" : "RiStarLine"} size={size} />
          </button>
        );
      })}
    </div>
  );
};
