"use client";

import { useState } from "react";
import { useCart } from "@/lib/commerce/cart-store";
import { Button } from "../ui/button";

/** Envoie le panier à /api/checkout puis redirige vers Stripe Checkout. */
export function CheckoutButton() {
  const lines = useCart((s) => s.lines);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: lines.map(({ slug, variantId, quantity }) => ({ slug, variantId, quantity })) }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Une erreur est survenue, réessaie dans un instant.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue, réessaie dans un instant.");
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button className="w-full" onClick={checkout} disabled={pending || !lines.length} aria-busy={pending} aria-describedby={error ? "checkout-error" : undefined}>
        {pending ? "Redirection vers le paiement…" : "Passer commande"}
      </Button>
      {error && (
        <p id="checkout-error" role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}
      <p className="text-muted text-center text-xs">Paiement sécurisé par Stripe</p>
    </div>
  );
}
