import "server-only";
import type Stripe from "stripe";
import { sendOrderEmails } from "./email";
import { fromCents } from "./money";
import { getStripe } from "./stripe";

/**
 * Il n'y a pas de base de données : **Stripe est la source de vérité des
 * commandes** (dashboard Stripe → Paiements : articles, adresse, client).
 * Ce module transforme une session Stripe payée en récapitulatif pour les emails.
 */
export type OrderSummary = {
  number: string;
  createdAt: string;
  customer: { name: string; email: string; phone: string };
  shippingAddress: { name: string; line1: string; line2: string; postalCode: string; city: string; country: string };
  /** `details` : récapitulatif d'une pièce personnalisée, une ligne par choix. */
  items: { title: string; variantLabel: string; details?: string[]; unitPrice: number; quantity: number; image?: string }[];
  /** Mot laissé par le client (pièce personnalisée). */
  comment?: string;
  totals: { subtotal: number; shipping: number; discount: number; total: number };
  shippingMethod: string;
  stripePaymentIntentId: string;
};

/** "CMD-261127-4F2A1" : lisible, unique (dérivé de l'id de session Stripe). */
export function makeOrderNumber(session: Pick<Stripe.Checkout.Session, "id" | "created">) {
  const d = new Date(session.created * 1000);
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `CMD-${ymd}-${session.id.slice(-5).toUpperCase()}`;
}

export function toOrderSummary(session: Stripe.Checkout.Session): OrderSummary {
  const shipping = session.collected_information?.shipping_details;
  const rate = session.shipping_cost?.shipping_rate;
  const pi = session.payment_intent;
  return {
    number: makeOrderNumber(session),
    createdAt: new Date(session.created * 1000).toISOString(),
    customer: {
      name: session.customer_details?.name ?? shipping?.name ?? "",
      email: session.customer_details?.email ?? "",
      phone: session.customer_details?.phone ?? "",
    },
    shippingAddress: {
      name: shipping?.name ?? "",
      line1: shipping?.address.line1 ?? "",
      line2: shipping?.address.line2 ?? "",
      postalCode: shipping?.address.postal_code ?? "",
      city: shipping?.address.city ?? "",
      country: shipping?.address.country ?? "",
    },
    items: (session.line_items?.data ?? []).map((li) => {
      const product = li.price?.product as Stripe.Product | undefined;
      return {
        title: product?.name ?? li.description ?? "Article",
        variantLabel: product?.metadata?.variantLabel ?? "",
        details: product?.metadata?.details ? product.metadata.details.split("\n") : undefined,
        unitPrice: fromCents(li.price?.unit_amount),
        quantity: li.quantity ?? 1,
        image: product?.images?.[0],
      };
    }),
    totals: {
      subtotal: fromCents(session.amount_subtotal),
      shipping: fromCents(session.shipping_cost?.amount_total),
      discount: fromCents(session.total_details?.amount_discount),
      total: fromCents(session.amount_total),
    },
    comment: session.metadata?.comment || undefined,
    shippingMethod: typeof rate === "object" && rate ? (rate.display_name ?? "") : "",
    stripePaymentIntentId: typeof pi === "string" ? pi : (pi?.id ?? ""),
  };
}

/**
 * Appelé par le webhook quand un paiement est confirmé.
 * Idempotent : une fois les emails envoyés, on marque le PaymentIntent
 * (`metadata.order_notified`), donc un webhook rejoué n'envoie rien en double.
 */
export async function handlePaidCheckout(sessionId: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items.data.price.product", "shipping_cost.shipping_rate", "payment_intent"],
  });
  if (session.payment_status === "unpaid") return { skipped: "en attente de paiement" };

  const pi = session.payment_intent as Stripe.PaymentIntent | null;
  if (pi?.metadata?.order_notified === "true") return { skipped: "déjà traitée" };

  const order = toOrderSummary(session);
  await sendOrderEmails(order);

  if (pi) {
    // Visible dans le dashboard Stripe (recherche par n° de commande)
    await stripe.paymentIntents.update(pi.id, {
      description: `Commande ${order.number}`,
      metadata: { order_number: order.number, order_notified: "true" },
    });
  }
  return { processed: order.number };
}
