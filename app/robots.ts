import { DEFAULT_SITE_ORIGIN } from "@/lib/public-env";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard/",
          "/tree/",
          "/verify-otp/",
          "/reset-password/",
          "/forgot-password/",
        ],
      },
    ],
    sitemap: `${DEFAULT_SITE_ORIGIN}/sitemap.xml`,
  };
}
