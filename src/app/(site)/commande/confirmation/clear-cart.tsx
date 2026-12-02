"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/commerce/cart-store";

/** Vide le panier une fois le paiement validé. */
export function ClearCart() {
  useEffect(() => {
    void Promise.resolve(useCart.persist.rehydrate()).then(() => useCart.getState().clear());
  }, []);
  return null;
}
