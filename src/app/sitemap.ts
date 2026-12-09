import type { MetadataRoute } from "next";
import { projects } from "@/projects/registry";

const SITE = "https://davisamasoa.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, { url: `${SITE}/dimensoes` }, ...projects.map((p) => ({ url: `${SITE}/projects/${p.slug}` }))];
}
