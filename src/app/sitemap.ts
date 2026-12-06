import type { MetadataRoute } from "next";
import { readyPatterns } from "@/lib/catalog";
import { comparisons } from "@/lib/catalog/comparisons";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    ...readyPatterns.map((p) => "/patterns/" + p.slug),
    ...comparisons.map((c) => "/compare/" + c.slug),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
