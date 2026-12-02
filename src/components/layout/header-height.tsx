"use client";

import { useEffect } from "react";

/**
 * Publie la hauteur réelle du header collant dans la variable CSS
 * --header-height (utilisée pour les ancres et les éléments collants).
 * Elle varie selon l'écran et selon que le bandeau d'annonce est fermé.
 */
export function HeaderHeight({ targetId }: { targetId: string }) {
  useEffect(() => {
    const header = document.getElementById(targetId);
    if (!header) return;
    const update = () => document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, [targetId]);
  return null;
}
