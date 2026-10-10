import { DEFAULT_SITE_ORIGIN } from "@/lib/public-env";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = DEFAULT_SITE_ORIGIN;
  const lastModified = new Date();

  // Chỉ bao gồm các trang public để Google index
  const routes = [
    { url: "", priority: 1, changeFrequency: "weekly" as const },
    { url: "/login", priority: 0.8, changeFrequency: "monthly" as const },
    { url: "/register", priority: 0.8, changeFrequency: "monthly" as const },
    { url: "/forgot-password", priority: 0.3, changeFrequency: "monthly" as const },
  ];

  return routes.map((route) => ({
    url: `${base}${route.url}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
