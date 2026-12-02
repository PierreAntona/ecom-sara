import type { ReactNode } from "react";
import type { Settings } from "@/lib/types";
import { CartAnnouncer, CartDrawer } from "../cart/cart-drawer";
import { Footer } from "./footer";
import { Header } from "./header";
import { ScrollToTop } from "./scroll-to-top";

/** Habillage commun : lien d'évitement, header, contenu, footer, panier. */
export function SiteChrome({ settings, children }: { settings: Settings; children: ReactNode }) {
  return (
    <>
      {/* Premier élément focalisable : permet de sauter le menu au clavier */}
      <a
        href="#contenu"
        className="bg-accent text-accent-foreground sr-only z-50 rounded-full px-5 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <Header settings={settings} />
      <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer settings={settings} />
      <CartDrawer />
      <CartAnnouncer />
      <ScrollToTop />
    </>
  );
}
