"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/lib/commerce/cart-store";
import { CartLines } from "./cart-lines";

/**
 * Panneau latéral du panier. <dialog> natif + showModal() : piège du focus,
 * fermeture avec Échap, contenu derrière rendu inerte, focus rendu au bouton
 * d'ouverture à la fermeture — sans librairie.
 */
export function CartDrawer() {
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onClose={close}
      // Clic sur le fond (hors du panneau) = fermeture
      onClick={(e) => e.target === ref.current && close()}
      className="bg-background text-foreground m-0 ml-auto h-dvh max-h-none w-full max-w-md p-0 backdrop:bg-black/40 sm:border-l sm:border-border"
    >
      <div className="flex h-full flex-col px-4 py-4 sm:px-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="cart-title" className="text-3xl">
            Mon panier
          </h2>
          <button type="button" onClick={close} className="-mr-2 grid size-11 place-items-center rounded-full">
            <span className="sr-only">Fermer le panier</span>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <CartLines onNavigate={close} />
        </div>
      </div>
    </dialog>
  );
}

/** Zone invisible qui annonce "ajouté au panier", "retiré du panier"… aux lecteurs d'écran. */
export function CartAnnouncer() {
  const announcement = useCart((s) => s.announcement);
  return (
    <div role="status" aria-live="polite" className="sr-only">
      {announcement}
    </div>
  );
}
