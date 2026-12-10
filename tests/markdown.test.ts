import { describe, expect, it } from "vitest";
import { markdownHeadings, plainText } from "@/components/ui/markdown";

describe("plainText", () => {
  it("retire gras, italique et code", () => {
    expect(plainText("***Préambule***")).toBe("Préambule");
    expect(plainText("**Article 1** – *Produits*")).toBe("Article 1 – Produits");
    expect(plainText("_Livraison_ et `suivi`")).toBe("Livraison et suivi");
  });

  it("garde le texte des liens et les caractères échappés", () => {
    expect(plainText("Voir [la boutique](/boutique)")).toBe("Voir la boutique");
    expect(plainText("Article 1\\. Prix")).toBe("Article 1. Prix");
  });

  it("garde les tirets bas à l'intérieur des mots", () => {
    expect(plainText("fichier_final")).toBe("fichier_final");
  });
});

describe("markdownHeadings", () => {
  it("donne des titres de sommaire sans mise en forme, avec leur ancre", () => {
    const md = "# **Titre**\n\n## ***Préambule***\n\nTexte\n\n## ***Article 1 – Produits proposés***\n\n### **1.1 – Détail**";
    expect(markdownHeadings(md)).toEqual([
      { text: "Préambule", id: "preambule" },
      { text: "Article 1 – Produits proposés", id: "article-1-produits-proposes" },
    ]);
  });
});
