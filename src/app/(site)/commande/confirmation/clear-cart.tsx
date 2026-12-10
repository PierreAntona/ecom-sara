"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/commerce/cart-store";
import { useCustomizerDraft } from "@/lib/customizer-draft";

/**
 * Vide le panier une fois le paiement validé, sauf après le paiement d'une pièce
 * personnalisée (`?panier=conserve`, cf. KEEP_CART_PARAM) : le panier n'a pas été
 * payé. Les choix de personnalisation en cours sont, eux, toujours oubliés.
 */
export function ClearCart() {
  useEffect(() => {
    useCustomizerDraft.persist.clearStorage();
    if (new URLSearchParams(window.location.search).get("panier") === "conserve") return;
    void Promise.resolve(useCart.persist.rehydrate()).then(() => useCart.getState().clear());
  }, []);
  return null;
}
