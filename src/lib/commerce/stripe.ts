import "server-only";
import Stripe from "stripe";

let stripe: Stripe | null = null;

/** Client Stripe (instancié à la demande pour ne pas casser le build sans clé). */
export function getStripe() {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY manquant");
    stripe = new Stripe(key, { appInfo: { name: "ecom-sara" } });
  }
  return stripe;
}
