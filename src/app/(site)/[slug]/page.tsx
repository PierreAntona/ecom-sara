import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/sections/section-renderer";
import { getPage, getPageSlugs, getSettings } from "@/lib/catalog";
import { pageMetadata, pageShareImage } from "@/lib/seo";

/** Pages éditoriales (content/pages) : à propos, CGV, mentions légales… */
export const dynamicParams = false;
export const generateStaticParams = async () => (await getPageSlugs()).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage((await params).slug), getSettings()]);
  if (!page) return {};
  return pageMetadata({ siteName: settings.name, title: page.title, description: page.description, path: `/${page.slug}`, image: pageShareImage(page.sections) });
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return <SectionRenderer sections={page.sections} />;
}
