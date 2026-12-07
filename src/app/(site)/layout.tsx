import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/site-chrome";
import { VercelTracking } from "@/components/layout/vercel-tracking";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/catalog";
import { DEFAULT_SHARE_IMAGE } from "@/lib/seo";
import { fontVariables } from "../fonts";
import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(siteConfig.url),
    // Nom de la page d'abord (plus lisible dans Google et les onglets)
    title: { default: settings.name, template: `%s | ${settings.name}` },
    description: settings.description,
    openGraph: {
      siteName: settings.name,
      locale: siteConfig.locale.replace("-", "_"),
      type: "website",
      images: [{ url: DEFAULT_SHARE_IMAGE.src, alt: DEFAULT_SHARE_IMAGE.alt || settings.name }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Layout racine de la boutique (l'admin /keystatic a le sien). */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <html lang={siteConfig.lang} className={fontVariables} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <SiteChrome settings={settings}>{children}</SiteChrome>
        <VercelTracking />
      </body>
    </html>
  );
}
