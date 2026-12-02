import { describe, expect, it } from "vitest";
import { getProducts, getSettings } from "@/lib/catalog";
import { buildLineItems, buildShippingOptions, CheckoutError, checkoutRequestSchema } from "@/lib/commerce/checkout";
import { makeOrderNumber } from "@/lib/commerce/orders";

describe("checkout", async () => {
  const products = await getProducts();
  const product = products.find((p) => p.variants.length > 1)!;
  const variant = product.variants[1];

  it("utilise le prix du catalogue (jamais celui envoyé par le navigateur)", async () => {
    const { lineItems, subtotal } = await buildLineItems({ lines: [{ slug: product.slug, variantId: variant.id, quantity: 2 }] });
    expect(lineItems[0].price_data?.unit_amount).toBe(Math.round(variant.price * 100));
    expect(lineItems[0].quantity).toBe(2);
    expect(subtotal).toBeCloseTo(variant.price * 2);
  });

  it("envoie à Stripe des images en https depuis le site du client", async () => {
    const origin = "https://ecom-sara-git-ma-branche-x.vercel.app";
    const { lineItems } = await buildLineItems({ lines: [{ slug: product.slug, variantId: variant.id, quantity: 1 }] }, origin);
    expect(lineItems[0].price_data?.product_data?.images?.[0]).toBe(encodeURI(`${origin}${product.images[0].src}`));
    // En local (http), Stripe ne peut pas télécharger l'image : on n'en envoie pas
    const local = await buildLineItems({ lines: [{ slug: product.slug, variantId: variant.id, quantity: 1 }] }, "http://localhost:3000");
    expect(local.lineItems[0].price_data?.product_data?.images).toBeUndefined();
  });

  it("gère les produits à choix unique", async () => {
    const single = products.find((p) => p.variants.length === 1 && !p.variants[0].label)!;
    const { lineItems } = await buildLineItems({ lines: [{ slug: single.slug, variantId: "unique", quantity: 1 }] });
    expect(lineItems[0].price_data?.product_data?.description).toBeUndefined();
  });

  it("refuse un produit ou une déclinaison inconnue", async () => {
    await expect(buildLineItems({ lines: [{ slug: "inconnu", variantId: "a4", quantity: 1 }] })).rejects.toThrow(CheckoutError);
    await expect(buildLineItems({ lines: [{ slug: product.slug, variantId: "inexistante", quantity: 1 }] })).rejects.toThrow(CheckoutError);
  });

  it("valide la forme de la requête (quantités, panier vide)", () => {
    expect(checkoutRequestSchema.safeParse({ lines: [] }).success).toBe(false);
    expect(checkoutRequestSchema.safeParse({ lines: [{ slug: "a", variantId: "b", quantity: 0 }] }).success).toBe(false);
    expect(checkoutRequestSchema.safeParse({ lines: [{ slug: "a", variantId: "b", quantity: 1.5 }] }).success).toBe(false);
    expect(checkoutRequestSchema.safeParse({ lines: [{ slug: "a", variantId: "b", quantity: 1 }] }).success).toBe(true);
  });

  it("offre la livraison au-delà du seuil de gratuité", async () => {
    const { shippingRates } = await getSettings();
    const index = shippingRates.findIndex((r) => r.freeAbove != null);
    if (index < 0) return;
    const rate = shippingRates[index];
    expect(buildShippingOptions(shippingRates, rate.freeAbove! - 1)[index].shipping_rate_data?.fixed_amount?.amount).toBe(Math.round(rate.price * 100));
    expect(buildShippingOptions(shippingRates, rate.freeAbove!)[index].shipping_rate_data?.fixed_amount?.amount).toBe(0);
  });

  it("livraison incluse quand tout le panier l'inclut", () => {
    const options = buildShippingOptions([], 10, true);
    expect(options).toHaveLength(1);
    expect(options[0].shipping_rate_data?.fixed_amount?.amount).toBe(0);
  });

  it("génère un numéro de commande lisible", () => {
    expect(makeOrderNumber({ id: "cs_test_a1B2c3D4e5", created: Date.UTC(2026, 10, 27) / 1000 })).toBe("CMD-261127-3D4E5");
  });
});
