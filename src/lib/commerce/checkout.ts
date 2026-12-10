import "server-only";
import type Stripe from "stripe";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { findVariant, getSettings } from "@/lib/catalog";
import type { ShippingRate } from "@/lib/types";
import { toCents } from "./money";
import { getStripe } from "./stripe";

export const checkoutRequestSchema = z.object({
  lines: z
    .array(
      z.object({
        slug: z.string().min(1).max(200),
        variantId: z.string().min(1).max(100),
        quantity: z.number().int().min(1).max(siteConfig.commerce.maxQuantityPerLine),
      }),
    )
    .min(1)
    .max(50),
});
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

/** Erreur affichable au client (produit retiré, indisponible…). */
export class CheckoutError extends Error {}

/**
 * Construit les lignes Stripe. Les prix viennent TOUJOURS du catalogue, jamais du navigateur.
 * `baseUrl` sert aux images envoyées à Stripe (puis reprises dans l'email) : on
 * prend le site sur lequel le client commande, où les fichiers existent forcément.
 */
export async function buildLineItems(req: CheckoutRequest, baseUrl: string = siteConfig.url) {
  let subtotal = 0;
  let allShippingIncluded = true;
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  for (const line of req.lines) {
    const found = await findVariant(line.slug, line.variantId);
    if (!found) throw new CheckoutError("Un article de ton panier n'est plus disponible. Retire-le pour continuer.");
    const { product, variant } = found;
    const name = variant.label ? `« ${product.title} — ${variant.label} »` : `« ${product.title} »`;
    if (!variant.available) throw new CheckoutError(`${name} n'est plus disponible.`);

    subtotal += variant.price * line.quantity;
    allShippingIncluded &&= product.shippingIncluded;
    const imageUrl = product.images[0] ? `${baseUrl}${product.images[0].src}` : "";
    lineItems.push({
      quantity: line.quantity,
      price_data: {
        currency: siteConfig.currency,
        unit_amount: toCents(variant.price),
        product_data: {
          name: product.title,
          description: variant.label ? `${product.optionName || "Option"} : ${variant.label}` : undefined,
          // Stripe doit pouvoir télécharger l'image : seulement en https (pas en local)
          images: imageUrl.startsWith("https://") ? [encodeURI(imageUrl)] : undefined,
          metadata: { slug: product.slug, variantId: variant.id, variantLabel: variant.label },
        },
      },
    });
  }
  return { lineItems, subtotal, allShippingIncluded };
}

export function buildShippingOptions(rates: ShippingRate[], subtotal: number, allShippingIncluded = false): Stripe.Checkout.SessionCreateParams.ShippingOption[] {
  if (allShippingIncluded) {
    return [{ shipping_rate_data: { type: "fixed_amount", display_name: "Livraison incluse", fixed_amount: { amount: 0, currency: siteConfig.currency } } }];
  }
  return rates.slice(0, 5).map((rate) => {
    const free = rate.freeAbove != null && subtotal >= rate.freeAbove;
    return {
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: free ? `${rate.label} (offerte)` : rate.label,
        fixed_amount: { amount: free ? 0 : toCents(rate.price), currency: siteConfig.currency },
        delivery_estimate:
          rate.minDays && rate.maxDays
            ? { minimum: { unit: "business_day", value: rate.minDays }, maximum: { unit: "business_day", value: rate.maxDays } }
            : undefined,
      },
    };
  });
}

/**
 * Crée une session Stripe Checkout et renvoie son URL.
 * `origin` = adresse du site d'où vient le client (production, preview Vercel
 * ou localhost) : il y est renvoyé après le paiement.
 */
export async function createCheckoutSession(req: CheckoutRequest, origin: string = siteConfig.url): Promise<string> {
  const { lineItems, subtotal, allShippingIncluded } = await buildLineItems(req, origin);
  return openCheckoutSession({ lineItems, subtotal, allShippingIncluded, origin, cancelPath: siteConfig.routes.cart });
}

/** Paramètre de la page de confirmation : le panier n'a pas été payé, ne pas le vider. */
export const KEEP_CART_PARAM = "panier=conserve";

type SessionInput = {
  lineItems: Stripe.Checkout.SessionCreateParams.LineItem[];
  subtotal: number;
  allShippingIncluded?: boolean;
  origin: string;
  /** Page où revenir si le client abandonne le paiement. */
  cancelPath: string;
  /** Paiement hors panier (pièce personnalisée) : le panier est conservé au retour. */
  keepCart?: boolean;
  /** Conservé avec le paiement (repris dans les emails de commande). */
  metadata?: Record<string, string>;
};

/** Session Stripe Checkout commune au panier et à la personnalisation. */
export async function openCheckoutSession({ lineItems, subtotal, allShippingIncluded = false, origin, cancelPath, keepCart, metadata }: SessionInput): Promise<string> {
  const settings = await getSettings();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    locale: siteConfig.lang,
    line_items: lineItems,
    // Moyens de paiement : gérés depuis le dashboard Stripe (CB, Apple Pay…)
    shipping_address_collection: { allowed_countries: [...siteConfig.commerce.shippingCountries] },
    shipping_options: buildShippingOptions(settings.shippingRates, subtotal, allShippingIncluded),
    phone_number_collection: { enabled: siteConfig.commerce.collectPhone },
    allow_promotion_codes: true,
    billing_address_collection: "auto",
    metadata,
    // Aussi sur le paiement : visible dans le dashboard Stripe → Paiements
    payment_intent_data: metadata ? { metadata } : undefined,
    success_url: `${origin}${siteConfig.routes.checkoutSuccess}?session_id={CHECKOUT_SESSION_ID}${keepCart ? `&${KEEP_CART_PARAM}` : ""}`,
    cancel_url: `${origin}${cancelPath}`,
  });

  if (!session.url) throw new Error("Stripe n'a pas renvoyé d'URL de paiement");
  return session.url;
}
