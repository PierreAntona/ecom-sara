"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Remonte en haut de page à chaque nouvelle page.
 *
 * Par défaut, Next.js conserve la position de défilement tant que la nouvelle
 * page est visible : en cliquant un produit en bas de l'accueil, on arrivait au
 * milieu de la fiche. Exceptions conservées :
 *  - bouton « retour / suivant » du navigateur : il restaure la position ;
 *  - lien vers une ancre (#article-3) : le navigateur fait défiler jusqu'à elle.
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const isHistoryNavigation = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      isHistoryNavigation.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isHistoryNavigation.current) {
      isHistoryNavigation.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
