import type { Metadata } from "next";
import { brand } from "@/config/brand.config";
import { seo } from "@/config/seo.config";

export type PageMeta = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  type?: "website" | "article";
};

export const buildMetadata = ({
  title,
  description = seo.defaultDescription,
  path = "/",
  image = "/brand/og-default.png",
  noIndex = false,
  type = "website",
}: PageMeta = {}): Metadata => {
  const resolvedTitle = title ? seo.titleTemplate.replace("%s", title) : seo.defaultTitle;
  const url = `${brand.domain}${path}`;
  return {
    metadataBase: new URL(brand.domain),
    title: resolvedTitle,
    description,
    keywords: [...seo.keywords],
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: seo.robots.index, follow: seo.robots.follow },
    openGraph: {
      type,
      siteName: brand.name,
      title: resolvedTitle,
      description,
      url,
      locale: seo.openGraph.locale,
      images: [{ url: image, width: 1200, height: 630, alt: `${brand.name} — ${brand.tagline}` }],
    },
    twitter: {
      card: seo.twitter.card,
      title: resolvedTitle,
      description,
      images: [image],
    },
    icons: {
      icon: brand.logo.favicon,
      apple: "/brand/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
  };
};
