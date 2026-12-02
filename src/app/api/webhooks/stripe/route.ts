import { NextResponse } from "next/server";
import { handlePaidCheckout } from "@/lib/commerce/orders";
import { getStripe } from "@/lib/commerce/stripe";

/**
 * Webhook Stripe. Événements à activer dans le dashboard :
 *  - checkout.session.completed
 *  - checkout.session.async_payment_succeeded (virement / SEPA)
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new NextResponse("Webhook non configuré", { status: 400 });

  let event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch (err) {
    console.error("[stripe webhook] signature invalide", err);
    return new NextResponse("Signature invalide", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const result = await handlePaidCheckout(event.data.object.id);
        console.info("[stripe webhook]", event.type, result);
        break;
      }
      default:
        break;
    }
  } catch (err) {
    // 500 → Stripe réessaiera automatiquement (traitement idempotent).
    console.error("[stripe webhook] échec", err);
    return new NextResponse("Erreur de traitement", { status: 500 });
  }

  return NextResponse.json({ received: true });
}
