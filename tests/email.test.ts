import { describe, expect, it } from "vitest";
import { customerConfirmationEmail } from "@/lib/commerce/email-templates";
import type { OrderSummary } from "@/lib/commerce/orders";

const order: OrderSummary = {
  number: "CMD-261202-ABCDE",
  createdAt: "2026-12-02T10:00:00.000Z",
  customer: { name: "Camille Martin", email: "camille@example.com", phone: "" },
  shippingAddress: { name: "Camille Martin", line1: "1 rue des Lilas", line2: "", postalCode: "75011", city: "Paris", country: "FR" },
  items: [{ title: "Sac <cabas>", variantLabel: "", unitPrice: 45, quantity: 1 }],
  totals: { subtotal: 45, shipping: 4.5, discount: 0, total: 49.5 },
  shippingMethod: "Lettre suivie",
  stripePaymentIntentId: "pi_123",
};

describe("email de confirmation", () => {
  const email = customerConfirmationEmail(order, {
    shopName: "Ma boutique",
    siteUrl: "https://exemple.fr",
    contactEmail: "contact@exemple.fr",
    texts: { intro: ["Premier paragraphe.", "Second paragraphe."], nextSteps: "Je prépare ta commande.", signOff: "À très vite,", signature: "Camille" },
  });

  it("reprend les textes des Réglages", () => {
    expect(email.html).toContain("<p style=\"margin:0 0 14px;\">Premier paragraphe.</p>");
    expect(email.html).toContain("Second paragraphe.");
    expect(email.html).toContain("Je prépare ta commande.");
    expect(email.html).toContain("À très vite,<br>Camille");
    expect(email.text).toContain("Premier paragraphe.\nSecond paragraphe.");
  });

  it("salue par le prénom et échappe le HTML", () => {
    expect(email.html).toContain("Merci Camille !");
    expect(email.html).toContain("Sac &#60;cabas&#62;");
    expect(email.html).not.toContain("Sac <cabas>");
  });
});
