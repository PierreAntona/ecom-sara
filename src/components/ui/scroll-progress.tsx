"use client";

import { useEffect } from "react";

/**
 * Relais JavaScript des animations au défilement `scroll-drift` / `scroll-spin`
 * (globals.css) pour les navigateurs sans « scroll-driven animations » (Firefox…) :
 * publie l'avancement du défilement sur le 1er écran (0 → 1) dans --page-scroll.
 * Ne fait rien si le navigateur gère l'animation en CSS.
 */
export function ScrollProgress() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: scroll()")) return;
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      root.style.setProperty("--page-scroll", String(Math.min(1, scrollY / (innerHeight * 0.8))));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      root.style.removeProperty("--page-scroll");
    };
  }, []);
  return null;
}
