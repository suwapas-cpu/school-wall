import type { MetadataRoute } from "next";
import { config } from "@/lib/config";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/compare", "/account"] }, sitemap: `${config.siteUrl}/sitemap.xml` };
}
