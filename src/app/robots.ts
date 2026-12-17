import type { MetadataRoute } from "next";
import { brand } from "@/config/brand.config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/my-bookings", "/profile", "/wishlist"] },
    sitemap: `${brand.domain}/sitemap.xml`,
  };
}
