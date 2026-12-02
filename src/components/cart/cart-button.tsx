"use client";

import { cartCount, useCart } from "@/lib/commerce/cart-store";

/** Bouton panier du header. Le nombre d'articles fait partie du nom accessible. */
export function CartButton() {
  const count = useCart((s) => cartCount(s.lines));
  const open = useCart((s) => s.open);
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      className="-mr-2 flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2"
    >
      <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 7h12l-1 13H7L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      <span className="sr-only">Panier, {count} article{count > 1 ? "s" : ""}</span>
      <span aria-hidden className="bg-accent text-accent-foreground grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs tabular-nums">
        {count}
      </span>
    </button>
  );
}
