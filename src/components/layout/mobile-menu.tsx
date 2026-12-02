"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Link as LinkValue } from "@/lib/types";
import { NavLinks } from "./nav-links";

/**
 * Menu mobile (motif "disclosure") : bouton aria-expanded/aria-controls,
 * fermeture avec Échap (focus rendu au bouton) et à chaque changement de page.
 */
export function MobileMenu({ links }: { links: LinkValue[] }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Ferme le menu après navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-mobile"
        className="-ml-2 grid size-11 place-items-center rounded-full"
      >
        <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
        <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav id="menu-mobile" aria-label="Menu principal" hidden={!open} className="bg-background border-border absolute inset-x-0 top-full border-b shadow-sm">
        <NavLinks links={links} className="container-site flex flex-col py-4 font-serif text-2xl" linkClassName="flex min-h-12 items-center" />
      </nav>
    </div>
  );
}
