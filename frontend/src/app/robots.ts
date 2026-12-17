import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Public pages are indexable; the signed-in app and admin console are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/dashboard",
        "/wallets",
        "/activity",
        "/profile",
        "/send",
        "/receive",
        "/buy-sell",
        "/bills",
        "/rates",
        "/offline",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
