import { describe, expect, it } from "vitest";
import { buildCustomLineItem, customCheckoutSchema } from "@/lib/commerce/custom-checkout";
import { customerConfirmationEmail, shopNotificationEmail } from "@/lib/commerce/email-templates";
import type { OrderSummary } from "@/lib/commerce/orders";
import {
  type CustomChoice,
  customOrderDetails,
  customPrice,
  fittingSize,
  resolveCustomChoice,
  sizeLimits,
} from "@/lib/customization";
import type { CustomModel, EmbroideryThread, Fabric } from "@/lib/types";

const img = (src: string) => ({ src, alt: "" });

const model: CustomModel = {
  slug: "couverture",
  title: "Couverture",
  shape: "cover",
  image: img("/images/m.jpg"),
  sizes: [
    { id: "s", label: "S", maxHeight: 18, maxWidth: 12, maxThickness: 3, price: 30 },
    { id: "m", label: "M", maxHeight: 22, maxWidth: 16, maxThickness: 4, price: 35 },
    { id: "l", label: "L", price: 40 },
  ],
  ruffleExtra: 5,
  embroideryExtra: 6.5,
  embroideryMaxLength: 10,
};
const fabrics: Fabric[] = [
  { slug: "vichy", title: "Vichy cerises", image: img("/v.jpg"), look: { motif: "gingham", background: "#ffffff", color: "#c62b3b" } },
  { slug: "fraises", title: "Fraises", image: img("/f.jpg"), look: { motif: "strawberries", background: "#ece6dd", color: "#c8312f" } },
];
const threads: EmbroideryThread[] = [{ slug: "bordeaux", title: "Bordeaux", color: "#7b2338" }];
const catalog = { models: [model], fabrics, threads };

const choice: CustomChoice = {
  model: "couverture",
  size: "m",
  dimensions: { height: 21.5, width: 15, thickness: 3 },
  exterior: "vichy",
  lining: "fraises",
  ruffle: "none",
  comment: "",
};

describe("tailles et prix", () => {
  it("additionne la taille et les suppléments", () => {
    expect(customPrice(model, model.sizes[1], "none", false)).toBe(35);
    expect(customPrice(model, model.sizes[1], "lining", true)).toBe(46.5);
  });
  it("conseille la plus petite taille qui accueille le livre", () => {
    expect(fittingSize(model, { height: 17, width: 11, thickness: 2 })?.id).toBe("s");
    expect(fittingSize(model, { height: 21, width: 15, thickness: 3.5 })?.id).toBe("m");
    // Pas de maximum pour L : tout y entre
    expect(fittingSize(model, { height: 40, width: 30, thickness: 9 })?.id).toBe("l");
  });
  it("décrit les dimensions maximales d'une taille", () => {
    expect(sizeLimits(model.sizes[1])).toBe("jusqu'à 22 × 16 cm, 4 cm d'épaisseur");
    expect(sizeLimits(model.sizes[2])).toBe("");
  });
});

describe("resolveCustomChoice", () => {
  it("relit un choix complet et calcule son prix", () => {
    const r = resolveCustomChoice(catalog, { ...choice, ruffle: "exterior", embroidery: { text: "  Léa   2026 ", thread: "bordeaux" }, comment: " Merci\r\n! " });
    if (!r.ok) throw new Error(r.error);
    expect(r.order.price).toBe(46.5);
    expect(r.order.embroidery).toEqual({ text: "Léa 2026", thread: threads[0] });
    expect(r.order.comment).toBe("Merci\n!");
  });

  it("guide vers l'étape manquante, dans l'ordre", () => {
    const error = (c: Partial<CustomChoice>) => {
      const r = resolveCustomChoice(catalog, { ...choice, ...c });
      return r.ok ? "" : r.error;
    };
    expect(error({ model: "" })).toBe("Choisis un modèle.");
    expect(error({ model: "retire" })).toContain("n'est plus proposé");
    expect(error({ size: "" })).toBe("Choisis une taille.");
    expect(error({ dimensions: { height: Number.NaN, width: 15, thickness: 3 } })).toContain("hauteur, la largeur et l'épaisseur");
    expect(error({ dimensions: { height: 0, width: 15, thickness: 3 } })).toContain("hauteur");
    expect(error({ exterior: "" })).toBe("Choisis le tissu extérieur.");
    expect(error({ lining: "inconnu" })).toContain("n'est plus proposé");
    expect(error({ embroidery: { text: " ", thread: "bordeaux" } })).toBe("Écris le texte à broder.");
    expect(error({ embroidery: { text: "Anne-Sophie !", thread: "bordeaux" } })).toContain("10 caractères maximum");
    expect(error({ embroidery: { text: "Léa", thread: "" } })).toBe("Choisis la couleur du fil à broder.");
    expect(error({ comment: "a".repeat(501) })).toContain("trop long");
  });

  it("refuse un livre trop grand pour la taille choisie et conseille la bonne", () => {
    const r = resolveCustomChoice(catalog, { ...choice, size: "s" });
    expect(r).toEqual({ ok: false, error: "Ces mesures dépassent la taille S : choisis plutôt la taille M." });
  });
});

describe("paiement d'une pièce personnalisée", () => {
  const r = resolveCustomChoice(catalog, { ...choice, ruffle: "lining", embroidery: { text: "Léa", thread: "bordeaux" } });
  if (!r.ok) throw new Error(r.error);

  it("utilise le prix du catalogue et décrit chaque choix", () => {
    const line = buildCustomLineItem(r.order, "https://exemple.fr");
    expect(line.price_data?.unit_amount).toBe(4650);
    expect(line.price_data?.product_data?.name).toBe("Couverture sur mesure");
    expect(line.price_data?.product_data?.images?.[0]).toBe("https://exemple.fr/images/m.jpg");
    const details = line.price_data?.product_data?.metadata?.details;
    expect(details).toBe(customOrderDetails(r.order).join("\n"));
    expect(details).toContain("Taille M, livre de 21,5 × 15 × 3 cm");
    expect(details).toContain("Bordure froufrou dans le tissu de la doublure");
    expect(details).toContain("Broderie « Léa », fil Bordeaux");
  });

  it("n'accepte ni prix ni chemin de retour extérieur", () => {
    const body = { ...choice, returnPath: "/personnalisation" };
    expect(customCheckoutSchema.safeParse(body).success).toBe(true);
    expect(customCheckoutSchema.safeParse({ ...body, returnPath: "//pirate.example" }).success).toBe(false);
    expect(customCheckoutSchema.safeParse({ ...body, returnPath: "https://pirate.example" }).success).toBe(false);
    expect(customCheckoutSchema.safeParse({ ...body, ruffle: "rose" }).success).toBe(false);
    expect(customCheckoutSchema.parse({ ...body, price: 1 })).not.toHaveProperty("price");
  });
});

describe("emails d'une commande personnalisée", () => {
  const order: OrderSummary = {
    number: "CMD-261209-ABCDE",
    createdAt: "2026-12-09T10:00:00.000Z",
    customer: { name: "Léa", email: "lea@example.com", phone: "" },
    shippingAddress: { name: "Léa", line1: "1 rue des Lilas", line2: "", postalCode: "75011", city: "Paris", country: "FR" },
    items: [{ title: "Couverture sur mesure", variantLabel: "Taille M", details: ["Tissu extérieur : Vichy <cerises>"], unitPrice: 35, quantity: 1 }],
    comment: "Pour le 24 <b>décembre</b>",
    totals: { subtotal: 35, shipping: 4.5, discount: 0, total: 39.5 },
    shippingMethod: "Lettre suivie",
    stripePaymentIntentId: "pi_123",
  };
  const ctx = {
    shopName: "Atelier",
    siteUrl: "https://exemple.fr",
    contactEmail: "contact@exemple.fr",
    texts: { intro: ["Merci."], nextSteps: "Je couds ta pièce.", signOff: "À bientôt,", signature: "L'atelier" },
  };

  it("reprennent le détail des choix et le mot du client, échappés", () => {
    for (const email of [customerConfirmationEmail(order, ctx), shopNotificationEmail(order)]) {
      expect(email.html).toContain("Tissu extérieur : Vichy &#60;cerises&#62;");
      expect(email.html).toContain("Pour le 24 &#60;b&#62;décembre&#60;/b&#62;");
      expect(email.text).toContain("    Tissu extérieur : Vichy <cerises>");
      expect(email.text).toContain("Pour le 24 <b>décembre</b>");
    }
  });
});
