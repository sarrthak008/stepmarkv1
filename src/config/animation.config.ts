export const motion = {
  duration: {
    instant: 0.12,
    fast: 0.2,
    base: 0.35,
    slow: 0.6,
    hero: 0.9,
  },
  ease: {
    standard: "power2.out",
    emphasized: "expo.out",
    spring: "back.out(1.6)",
    inOut: "power2.inOut",
  },
  stagger: {
    tight: 0.04,
    base: 0.06,
    loose: 0.1,
  },
  distance: {
    sm: 8,
    md: 16,
    lg: 24,
  },
  scroll: {
    start: "top 85%",
    once: true,
  },
  lenis: {
    duration: 1.1,
    smoothWheel: true,
    touchMultiplier: 1.5,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  },
} as const;

export const reducedMotionDuration = 0.2;
