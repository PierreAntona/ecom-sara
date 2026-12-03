"use client";

import { cartCount, useCart } from "@/lib/commerce/cart-store";

/** Bouton panier du header, en toutes lettres : « Mon panier (2) ». */
export function CartButton() {
  const count = useCart((s) => cartCount(s.lines));
  const open = useCart((s) => s.open);
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      className="-mr-2 flex min-h-11 items-center gap-1 px-2 font-serif text-lg underline-offset-8 hover:underline"
    >
      <span aria-hidden>
        <span className="hidden sm:inline">Mon panier</span>
        <span className="sm:hidden">Panier</span> <span className="tabular-nums">({count})</span>
      </span>
      <span className="sr-only">
        Mon panier, {count} article{count > 1 ? "s" : ""}
      </span>
    </button>
  );
}
