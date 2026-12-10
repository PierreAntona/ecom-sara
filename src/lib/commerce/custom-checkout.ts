import "server-only";
import type Stripe from "stripe";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { getCustomization } from "@/lib/catalog";
import { type CustomOrder, customOrderDetails, resolveCustomChoice } from "@/lib/customization";
import { CheckoutError, openCheckoutSession } from "./checkout";
import { toCents } from "./money";

const slug = z.string().max(200);

/** Corps envoyé par la page : seulement des identifiants et des mesures, jamais de prix. */
export const customCheckoutSchema = z.object({
  model: slug,
  size: z.string().max(100),
  dimensions: z.object({ height: z.number(), width: z.number(), thickness: z.number() }),
  exterior: slug,
  lining: slug,
  ruffle: z.enum(["none", "exterior", "lining"]),
  embroidery: z.object({ text: z.string().max(200), thread: slug }).optional(),
  comment: z.string().max(4000),
  /** Page de la personnalisation, pour y revenir si le paiement est abandonné. */
  returnPath: z
    .string()
    .max(200)
    .regex(/^\/[a-z0-9-]*$/),
});
export type CustomCheckoutRequest = z.infer<typeof customCheckoutSchema>;

/** Ligne Stripe de la pièce : nom, récapitulatif des choix (repris dans les emails) et prix du catalogue. */
export function buildCustomLineItem(order: CustomOrder, baseUrl: string = siteConfig.url): Stripe.Checkout.SessionCreateParams.LineItem {
  const details = customOrderDetails(order);
  const imageUrl = `${baseUrl}${order.model.image.src}`;
  return {
    quantity: 1,
    price_data: {
      currency: siteConfig.currency,
      unit_amount: toCents(order.price),
      product_data: {
        name: `${order.model.title} sur mesure`,
        description: details.join(" · "),
        // Stripe doit pouvoir télécharger l'image : seulement en https (pas en local)
        images: imageUrl.startsWith("https://") ? [encodeURI(imageUrl)] : undefined,
        metadata: {
          kind: "custom",
          model: order.model.slug,
          variantLabel: `Taille ${order.size.label}`,
          // Une métadonnée Stripe fait 500 caractères au plus
          details: details.join("\n").slice(0, 500),
        },
      },
    },
  };
}

/** Relit le choix dans le catalogue (prix compris) puis ouvre le paiement Stripe. */
export async function createCustomCheckoutSession(req: CustomCheckoutRequest, origin: string = siteConfig.url): Promise<string> {
  const resolved = resolveCustomChoice(await getCustomization(), req);
  if (!resolved.ok) throw new CheckoutError(resolved.error);
  const { order } = resolved;
  return openCheckoutSession({
    lineItems: [buildCustomLineItem(order, origin)],
    subtotal: order.price,
    origin,
    cancelPath: req.returnPath,
    keepCart: true,
    metadata: order.comment ? { comment: order.comment } : undefined,
  });
}
