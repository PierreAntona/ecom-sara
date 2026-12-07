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
        className="link-line -ml-2 flex min-h-11 items-center px-2 font-serif text-lg hover:underline"
      >
        {open ? "Fermer" : "Menu"}
        {open && <span className="sr-only"> le menu</span>}
      </button>
      <nav id="menu-mobile" aria-label="Menu principal" hidden={!open} className="bg-background border-border absolute inset-x-0 top-full border-b shadow-sm">
        <NavLinks links={links} className="container-site flex flex-col py-4 font-serif text-2xl" linkClassName="link-line flex min-h-12 items-center hover:underline" />
      </nav>
    </div>
  );
}
