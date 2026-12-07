import { describe, expect, it } from "vitest";
import { customRequestCustomerEmail, customRequestShopEmail } from "@/lib/commerce/custom-request-emails";
import { findPreview, missingPreviews, parseCustomRequest, previewPrompt } from "@/lib/customization";
import type { CustomFormat, CustomPreview, Fabric } from "@/lib/types";

const img = (src: string) => ({ src, alt: "" });
const previews: CustomPreview[] = [
  { format: "bible", fabric: "vichy", image: img("/ai.jpg"), source: "ai" },
  { format: "bible", fabric: "vichy", image: img("/photo.jpg"), source: "photo" },
  { format: "trousse", fabric: "fraises", image: img("/t.jpg"), source: "ai" },
];

describe("findPreview", () => {
  it("préfère une photo à une image IA", () => {
    expect(findPreview(previews, "bible", "vichy")?.image.src).toBe("/photo.jpg");
  });
  it("prend l'image IA à défaut de photo", () => {
    expect(findPreview(previews, "trousse", "fraises")?.source).toBe("ai");
  });
  it("ne renvoie rien pour une association sans aperçu", () => {
    expect(findPreview(previews, "bible", "fraises")).toBeUndefined();
  });
});

describe("missingPreviews", () => {
  it("liste les associations sans aperçu", () => {
    const formats = [{ slug: "bible" }, { slug: "trousse" }];
    const fabrics = [{ slug: "vichy" }, { slug: "fraises" }];
    expect(missingPreviews(formats, fabrics, previews)).toEqual([
      { format: "bible", fabric: "fraises" },
      { format: "trousse", fabric: "vichy" },
    ]);
  });
});

describe("previewPrompt", () => {
  it("décrit le format, le tissu et la mise en scène", () => {
    const p = previewPrompt({ title: "Couverture de bible", dimensions: "15 × 22 cm" }, { title: "Vichy cerises" }, "STYLE");
    expect(p).toContain('"Couverture de bible" — 15 × 22 cm');
    expect(p).toContain('"Vichy cerises"');
    expect(p).toContain("STYLE");
  });
});

describe("parseCustomRequest", () => {
  const valid = { format: "bible", fabric: "vichy", name: "  Léa  ", email: "lea@exemple.fr", comment: "Bonjour\r\nmerci", website: "" };
  it("nettoie une demande valide", () => {
    const r = parseCustomRequest(valid);
    expect(r).toEqual({ ok: true, data: { ...valid, name: "Léa", comment: "Bonjour\nmerci" } });
  });
  it("refuse sans format ou tissu", () => {
    expect(parseCustomRequest({ ...valid, fabric: "" }).ok).toBe(false);
  });
  it("refuse un email invalide", () => {
    expect(parseCustomRequest({ ...valid, email: "lea@" }).ok).toBe(false);
  });
  it("refuse un message trop long", () => {
    expect(parseCustomRequest({ ...valid, comment: "a".repeat(2001) }).ok).toBe(false);
  });
  it("refuse un corps qui n'est pas un objet", () => {
    expect(parseCustomRequest(null).ok).toBe(false);
  });
});

describe("emails de demande", () => {
  const format: CustomFormat = { slug: "bible", title: "Couverture de bible", priceFrom: 35, image: img("/f.jpg") };
  const fabric: Fabric = { slug: "vichy", title: "Vichy cerises", image: img("/t.jpg") };
  const request = { format: "bible", fabric: "vichy", name: "<b>Léa</b>", email: "lea@exemple.fr", comment: "Lien : <a href=x>spam</a>", website: "" };
  const ctx = { shopName: "Atelier", siteUrl: "https://exemple.fr", contactEmail: "contact@exemple.fr", signOff: "À bientôt,", signature: "L'atelier" };

  it("la boutique reçoit le message, échappé", () => {
    const e = customRequestShopEmail({ request, format, fabric, preview: previews[1] }, ctx);
    expect(e.html).toContain("&#60;a href=x&#62;spam&#60;/a&#62;");
    expect(e.html).not.toContain("<a href=x>");
    expect(e.html).toContain("https://exemple.fr/photo.jpg");
    expect(e.text).toContain("Lien : <a href=x>spam</a>");
  });

  it("l'accusé de réception ne reprend rien de ce que le visiteur a tapé", () => {
    const e = customRequestCustomerEmail({ request, format, fabric }, ctx);
    for (const out of [e.subject, e.html, e.text]) {
      expect(out).not.toContain("spam");
      expect(out).not.toContain("Léa");
    }
    expect(e.text).toContain("Couverture de bible");
    expect(e.text).toContain("non contractuel");
  });
});
