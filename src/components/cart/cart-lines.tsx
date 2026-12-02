"use client";

import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cartSubtotal, useCart } from "@/lib/commerce/cart-store";
import { formatPrice } from "@/lib/commerce/money";
import { CheckoutButton } from "./checkout-button";

const MAX = siteConfig.commerce.maxQuantityPerLine;

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);

  if (!lines.length) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted">Ton panier est vide.</p>
        <Link href={siteConfig.routes.shop} onClick={onNavigate} className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">
          Découvrir les créations
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ul className="divide-border -mx-1 flex-1 divide-y overflow-y-auto px-1" aria-label="Articles du panier">
        {lines.map((l) => {
          const name = l.variantLabel ? `${l.title} (${l.variantLabel})` : l.title;
          return (
            <li key={`${l.slug}-${l.variantId}`} className="flex gap-4 py-4">
              <div className="bg-surface relative h-28 w-20 shrink-0 overflow-hidden rounded-lg">
                {l.imageSrc && <Image src={l.imageSrc} alt="" fill sizes="80px" className="object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <Link href={siteConfig.routes.product(l.slug)} onClick={onNavigate} className="font-serif text-lg leading-tight underline-offset-4 hover:underline">
                    {l.title}
                  </Link>
                  <span className="shrink-0 text-sm tabular-nums">{formatPrice(l.unitPrice * l.quantity)}</span>
                </div>
                <span className="text-muted text-sm">
                  {l.variantLabel ? `${l.variantLabel} · ` : ""}
                  {formatPrice(l.unitPrice)}
                </span>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <div role="group" aria-label={`Quantité : ${name}`} className="border-control-border flex items-center rounded-full border">
                    <button
                      type="button"
                      className="grid size-10 place-items-center rounded-full disabled:opacity-40"
                      onClick={() => setQuantity(l.slug, l.variantId, l.quantity - 1)}
                      disabled={l.quantity <= 1}
                    >
                      <span aria-hidden>−</span>
                      <span className="sr-only">Diminuer la quantité</span>
                    </button>
                    <output aria-live="polite" className="min-w-6 text-center text-sm tabular-nums">
                      <span className="sr-only">Quantité : </span>
                      {l.quantity}
                    </output>
                    <button
                      type="button"
                      className="grid size-10 place-items-center rounded-full disabled:opacity-40"
                      onClick={() => setQuantity(l.slug, l.variantId, l.quantity + 1)}
                      disabled={l.quantity >= MAX}
                    >
                      <span aria-hidden>+</span>
                      <span className="sr-only">Augmenter la quantité</span>
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(l.slug, l.variantId)} className="text-muted min-h-11 px-1 text-sm underline underline-offset-4">
                    Retirer<span className="sr-only"> {name} du panier</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="border-border space-y-3 border-t pt-4">
        <dl className="flex justify-between text-base">
          <dt>Sous-total</dt>
          <dd className="tabular-nums">{formatPrice(cartSubtotal(lines))}</dd>
        </dl>
        <p className="text-muted text-sm">Frais de livraison calculés à l&apos;étape suivante.</p>
        <CheckoutButton />
      </div>
    </div>
  );
}
