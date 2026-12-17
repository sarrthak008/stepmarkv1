"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";

export const Magnetic = ({ children, className }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    const element = ref.current;
    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
      gsap.to(element, { x, y, duration: motion.duration.fast, ease: motion.ease.standard });
    };
    const reset = () =>
      gsap.to(element, { x: 0, y: 0, duration: motion.duration.base, ease: motion.ease.spring });
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", reset);
    return () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", reset);
      gsap.killTweensOf(element);
    };
  }, [reducedMotion]);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
};
