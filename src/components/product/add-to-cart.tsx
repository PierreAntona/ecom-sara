"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import type { Variant } from "@/lib/types";
import { useCart } from "@/lib/commerce/cart-store";
import { Button } from "../ui/button";
import { Price } from "../ui/price";

type Props = {
  slug: string;
  title: string;
  imageSrc: string;
  optionName: string;
  variants: Variant[];
};

/** Choix de la déclinaison (groupe de boutons radio natifs) + ajout au panier. */
export function AddToCart({ slug, title, imageSrc, optionName, variants }: Props) {
  const firstAvailable = variants.find((v) => v.available) ?? variants[0];
  const [selectedId, setSelectedId] = useState(firstAvailable?.id);
  const add = useCart((s) => s.add);
  const variant = variants.find((v) => v.id === selectedId);
  const unavailable = !variant || !variant.available;

  return (
    <div className="space-y-6">
      {variant && (
        // Le prix change avec le format : annoncé poliment aux lecteurs d'écran
        <p aria-live="polite" className="text-3xl tabular-nums">
          <Price price={variant.price} compareAt={variant.compareAtPrice} />
        </p>
      )}
      {siteConfig.commerce.taxNotice && <p className="text-muted -mt-4 text-xs">{siteConfig.commerce.taxNotice}</p>}

      {variants.length > 1 && (
        <fieldset>
          <legend className="mb-3 text-sm font-medium">
            {optionName} : <span className="font-normal">{variant?.label}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <label
                key={v.id}
                className="border-control-border has-checked:bg-accent has-checked:text-accent-foreground has-checked:border-accent has-focus-visible:outline-accent flex min-h-11 min-w-16 cursor-pointer items-center justify-center rounded-full border px-5 text-sm transition-colors has-disabled:cursor-not-allowed has-disabled:line-through has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              >
                <input
                  type="radio"
                  name={`${slug}-variant`}
                  value={v.id}
                  checked={v.id === selectedId}
                  disabled={!v.available}
                  onChange={() => setSelectedId(v.id)}
                  className="sr-only"
                />
                {v.label}
                {!v.available && <span className="sr-only"> (indisponible)</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {variant?.shippingNote && (
        <p className="text-muted flex items-center gap-2 text-sm">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
            <circle cx="7" cy="17.5" r="1.5" />
            <circle cx="17" cy="17.5" r="1.5" />
          </svg>
          {variant.shippingNote}
        </p>
      )}

      <Button
        className="w-full sm:w-auto sm:min-w-64"
        disabled={unavailable}
        onClick={() => variant && add({ slug, variantId: variant.id, title, variantLabel: variant.label, unitPrice: variant.price, imageSrc })}
      >
        {unavailable ? "Indisponible" : "Ajouter au panier"}
      </Button>
    </div>
  );
}
