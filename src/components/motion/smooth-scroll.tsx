"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { motion } from "@/config/animation.config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap";

export const SmoothScroll = ({ children }: { children: React.ReactNode }) => {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    registerGsap();

    const lenis = new Lenis({
      duration: motion.lenis.duration,
      easing: motion.lenis.easing,
      smoothWheel: motion.lenis.smoothWheel,
      touchMultiplier: motion.lenis.touchMultiplier,
    });
    const update = () => ScrollTrigger.update();
    const tick = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", update);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return children;
};
