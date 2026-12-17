"use client";

import { useEffect, useRef } from "react";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, registerGsap } from "@/lib/gsap";

export const Counter = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!ref.current || !numberRef.current) return;
    if (reducedMotion) {
      numberRef.current.textContent = value.toLocaleString("en-IN");
      return;
    }
    registerGsap();
    const proxy = { current: 0 };
    const context = gsap.context(() => {
      gsap.to(proxy, {
        current: value,
        duration: motion.duration.slow,
        ease: motion.ease.standard,
        snap: { current: 1 },
        onUpdate: () => {
          if (numberRef.current) {
            numberRef.current.textContent = Math.round(proxy.current).toLocaleString("en-IN");
          }
        },
        scrollTrigger: { trigger: ref.current, start: motion.scroll.start, once: true },
      });
    }, ref);
    return () => context.revert();
  }, [reducedMotion, value]);

  return (
    <span ref={ref} className="tabular">
      <span ref={numberRef}>{value.toLocaleString("en-IN")}</span>
      {suffix}
    </span>
  );
};
