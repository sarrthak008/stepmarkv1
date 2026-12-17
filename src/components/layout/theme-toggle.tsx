"use client";

import { useEffect, useRef } from "react";
import { motion } from "@/config/animation.config";
import { useTheme } from "@/hooks/useTheme";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";
import { Icon } from "@/components/ui/icon";

export const ThemeToggle = () => {
  const { theme, preference, setTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const sunRef = useRef<HTMLSpanElement>(null);
  const moonRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || !sunRef.current || !moonRef.current) return;
    const context = gsap.context(() => {
      gsap.to(sunRef.current, {
        rotate: theme === "dark" ? -90 : 0,
        opacity: theme === "dark" ? 0 : 1,
        duration: motion.duration.base,
        ease: motion.ease.emphasized,
      });
      gsap.to(moonRef.current, {
        rotate: theme === "dark" ? 0 : 90,
        opacity: theme === "dark" ? 1 : 0,
        duration: motion.duration.base,
        ease: motion.ease.emphasized,
      });
    });
    return () => context.revert();
  }, [reducedMotion, theme]);

  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme (current: ${preference})`}
      onClick={() => setTheme(next)}
      className="relative grid size-11 place-items-center rounded-md text-label-secondary transition-colors hover:bg-bg-tertiary hover:text-label"
    >
      <span ref={sunRef} className="absolute">
        <Icon name="RiSunLine" size={20} />
      </span>
      <span ref={moonRef} className="absolute opacity-0">
        <Icon name="RiMoonLine" size={20} />
      </span>
    </button>
  );
};
