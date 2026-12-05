import type { MetadataRoute } from "next";
import { propiedades } from "@/data/properties";
import { site } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [{ url: site.url, lastModified: now, priority: 1 }, { url: `${site.url}/propiedades`, lastModified: now, priority: 0.9 }, ...propiedades.map((p) => ({ url: `${site.url}/propiedades/${p.slug}`, lastModified: now, priority: 0.7 }))];
}
