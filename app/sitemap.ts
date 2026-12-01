import type { MetadataRoute } from "next";
import { config } from "@/lib/config";
import { getSiteData } from "@/lib/data";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getSiteData();
  return ["/", "/dates", "/sources", "/privacy", ...d.schools.map((s) => `/schools/${s.id}`)].map((p) => ({ url: config.siteUrl + p }));
}
