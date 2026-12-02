import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/site-chrome";
import { ButtonLink } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/catalog";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

/** 404 des URL qui ne correspondent à aucune route (plusieurs layouts racine). */
export default async function GlobalNotFound() {
  const settings = await getSettings();
  return (
    <html lang={siteConfig.lang} className={fontVariables} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <SiteChrome settings={settings}>
          <div className="container-site py-16 text-center md:py-24">
            <h1 className="text-4xl sm:text-5xl">Page introuvable</h1>
            <p className="text-muted mt-4">Cette page n&apos;existe pas, ou plus.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
              <ButtonLink href={siteConfig.routes.shop} variant="outline">
                Voir les créations
              </ButtonLink>
            </div>
          </div>
        </SiteChrome>
      </body>
    </html>
  );
}
