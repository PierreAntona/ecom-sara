import type { Metadata } from "next";
import { SectionRenderer } from "@/components/sections/section-renderer";
import { getHomePage, getSettings } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getHomePage(), getSettings()]);
  return pageMetadata({ siteName: settings.name, absoluteTitle: `${settings.name} | ${page.title}`, description: page.description, path: "/" });
}

export default async function HomePage() {
  const page = await getHomePage();
  return <SectionRenderer sections={page.sections} />;
}
