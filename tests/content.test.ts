import { describe, expect, it } from "vitest";
import { getContent, variantId } from "@/lib/content";
import { validateContent } from "@/lib/content-validation";
import { productDescription } from "@/lib/seo";

describe("contenu (content/, édité via Keystatic)", async () => {
  const content = await getContent();

  it("est cohérent : images présentes, catégories et collections existantes, prix valides…", () => {
    expect(validateContent(content)).toEqual([]);
  });

  it("contient un catalogue et ses catégories", () => {
    expect(content.products.length).toBeGreaterThan(0);
    expect(content.categories.length).toBeGreaterThan(0);
    expect(content.products.every((p) => content.categories.some((c) => c.slug === p.category))).toBe(true);
  });

  it("trie les produits du plus récent au plus ancien", () => {
    const dates = content.products.map((p) => p.publishedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("hérite des blocs d'informations de la catégorie", () => {
    const p = content.products.find((x) => x.details.length > 0 && content.categories.find((c) => c.slug === x.category)?.details.length);
    const category = content.categories.find((c) => c.slug === p?.category);
    expect(p?.details.map((d) => d.title)).toEqual(category?.details.map((d) => d.title));
  });

  it("donne à chaque produit une meta description unique et ≤ 160 caractères", () => {
    const descriptions = content.products.map(productDescription);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    expect(descriptions.every((d) => d.length <= 160)).toBe(true);
  });

  it("dérive des identifiants de déclinaison stables", () => {
    expect(variantId("A4")).toBe("a4");
    expect(variantId("")).toBe("unique");
    expect(variantId("Taille L")).toBe("taille-l");
  });
});
