import { NextResponse } from "next/server";
import { CheckoutError } from "@/lib/commerce/checkout";
import { createCustomCheckoutSession, customCheckoutSchema } from "@/lib/commerce/custom-checkout";

/**
 * POST { model, size, dimensions, exterior, lining, ruffle, embroidery?, comment, returnPath } → { url }
 * Paiement d'une pièce personnalisée (page /personnalisation). Modèle, taille, tissus,
 * fil et prix sont relus dans le catalogue : le navigateur n'envoie aucun prix.
 */
export async function POST(request: Request) {
  const parsed = customCheckoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Demande invalide : recharge la page puis réessaie." }, { status: 400 });
  }
  try {
    const url = await createCustomCheckoutSession(parsed.data, new URL(request.url).origin);
    return NextResponse.json({ url });
  } catch (err) {
    if (err instanceof CheckoutError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("[custom-checkout]", err);
    return NextResponse.json({ error: "Le paiement est momentanément indisponible." }, { status: 500 });
  }
}
