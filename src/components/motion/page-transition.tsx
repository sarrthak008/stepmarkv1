"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";

export const PageTransition = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) return;
    // Avoid hiding content on initial mount/refresh (prevents white-screen if animation is interrupted).
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const tween = gsap.fromTo(
      node,
      { opacity: 0, y: motion.distance.sm },
      {
        opacity: 1,
        y: 0,
        duration: motion.duration.base,
        ease: motion.ease.inOut,
        clearProps: "opacity,transform",
      },
    );
    return () => {
      tween.kill();
      gsap.set(node, { clearProps: "opacity,transform" });
    };
  }, [pathname, reducedMotion]);

  return <div ref={ref}>{children}</div>;
};
