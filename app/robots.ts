import type { MetadataRoute } from "next";
import { isPreviewDeployment, siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/templates", "/products", "/customers", "/bills", "/api"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
