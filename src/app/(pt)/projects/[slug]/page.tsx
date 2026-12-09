import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DimensionsPage } from "@/features/experience/Page";
import { getProject, projects } from "@/projects/registry";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.seo.title,
    description: p.seo.description,
    openGraph: { title: p.seo.title, description: p.seo.description, images: [p.seo.image] },
    alternates: { canonical: `/projects/${p.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getProject(slug)) notFound();
  return <DimensionsPage initial={slug} />;
}
