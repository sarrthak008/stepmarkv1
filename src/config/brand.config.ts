export const brand = {
  name: "StepMark",
  tagline: "Your Adventure Travel Partner",
  logo: {
    light: "/brand/logo-light.svg",
    dark: "/brand/logo-dark.svg",
    mark: "/brand/mark.svg",
    favicon: "/brand/favicon.ico",
    alt: "StepMark logo",
  },
  domain: "https://www.stepmark.in",
  social: {
    instagram: "",
    facebook: "",
    youtube: "",
    x: "",
    linkedin: "",
  },
} as const;

export type Brand = typeof brand;
