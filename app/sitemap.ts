import type { MetadataRoute } from "next";
import { isPreviewDeployment, siteUrl } from "@/lib/site-url";
import { shopSlugs } from "@/lib/shop-guides";

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPreviewDeployment) return [];

  const paths = ["/", ...shopSlugs.map((slug) => `/for/${slug}`), "/privacy", "/terms", "/login", "/signup"];
  return paths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
