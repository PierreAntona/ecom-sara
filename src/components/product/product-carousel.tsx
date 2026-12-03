"use client";

import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";

/**
 * Carrousel horizontal : défilement natif (doigt, trackpad, flèches du clavier
 * une fois la zone focalisée) + boutons précédent/suivant. Pas d'autoplay.
 * Les cartes sont rendues côté serveur et passées en `children`.
 */
export function ProductCarousel({ label, children }: { label: string; children: ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" });
  };

  const nav = "flex min-h-11 items-center px-2 font-serif text-lg italic underline-offset-4 transition-opacity hover:underline disabled:opacity-30 disabled:hover:no-underline";

  return (
    <div role="region" aria-roledescription="carrousel" aria-label={label}>
      <ul
        ref={listRef}
        id={id}
        role="list"
        tabIndex={0}
        aria-label={`${label} — faire défiler horizontalement`}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 scrollbar-thin md:-mx-8 md:scroll-px-8 md:px-8 lg:gap-6"
      >
        {children}
      </ul>
      {/* Masqué quand tout tient à l'écran (rien à faire défiler) */}
      <div className={`mt-2 flex justify-end gap-4 ${!canPrev && !canNext ? "hidden" : ""}`}>
        <button type="button" className={nav} onClick={() => scroll(-1)} disabled={!canPrev} aria-controls={id} aria-label="Créations précédentes">
          ‹&nbsp;Précédentes
        </button>
        <button type="button" className={nav} onClick={() => scroll(1)} disabled={!canNext} aria-controls={id} aria-label="Créations suivantes">
          Suivantes&nbsp;›
        </button>
      </div>
    </div>
  );
}

/** Élément du carrousel (largeur responsive). */
export function CarouselItem({ children }: { children: ReactNode }) {
  return <li className="w-[72%] shrink-0 snap-start sm:w-[42%] lg:w-[calc(25%-1.125rem)]">{children}</li>;
}
