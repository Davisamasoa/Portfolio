import type { MetadataRoute } from "next";
import { projects } from "@/projects/registry";

const SITE = "https://davisamasoa.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, ...projects.map((p) => ({ url: `${SITE}/projects/${p.slug}` }))];
}
