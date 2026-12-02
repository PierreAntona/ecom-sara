import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { ClearCart } from "./clear-cart";

export const metadata: Metadata = { title: "Merci pour ta commande", robots: { index: false } };

/**
 * Page de retour après paiement Stripe. Les emails sont envoyés par le webhook
 * (fiable même si le client ferme l'onglet avant d'arriver ici).
 */
export default function ConfirmationPage() {
  return (
    <div className="container-site max-w-xl py-16 text-center md:py-24">
      <ClearCart />
      <h1 className="text-4xl sm:text-5xl md:text-6xl">Merci ✨</h1>
      <p className="text-muted mt-6">
        Ta commande est bien enregistrée. Tu vas recevoir un email de confirmation, et je te préviens dès qu&apos;elle est expédiée.
      </p>
      <ButtonLink href={siteConfig.routes.shop} className="mt-10">
        Continuer mes découvertes
      </ButtonLink>
    </div>
  );
}
