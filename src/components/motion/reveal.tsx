"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, registerGsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export const Reveal = ({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    registerGsap();
    const context = gsap.context(() => {
      if (reducedMotion) {
        gsap.fromTo(
          node,
          { opacity: 0 },
          { opacity: 1, duration: motion.duration.fast, delay, ease: motion.ease.standard, clearProps: "opacity" },
        );
        return;
      }
      gsap.fromTo(
        node,
        { opacity: 0, y: motion.distance.lg },
        {
          opacity: 1,
          y: 0,
          duration: motion.duration.slow,
          delay,
          ease: motion.ease.standard,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: node, start: motion.scroll.start, once: motion.scroll.once },
        },
      );
    }, ref);
    return () => {
      context.revert();
      gsap.set(node, { clearProps: "opacity,transform" });
    };
  }, [delay, reducedMotion]);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
};
