import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { formatPrice } from "./commerce/money";
import type { ImageRef, Product, Section } from "./types";

/** Image de partage par défaut (1200×630), aux couleurs de la marque (texte alternatif : nom de la boutique). */
export const DEFAULT_SHARE_IMAGE: ImageRef = { src: "/images/og-default.jpg", alt: "" };

const clamp = (text: string, max = 160) => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

/**
 * Métadonnées d'une page : titre, description, URL canonique, partage
 * (Open Graph / X) avec image. Toutes les pages passent par ici pour avoir
 * le même socle (nom du site, langue, image par défaut).
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  absoluteTitle,
  siteName,
}: {
  /** Nom de la boutique (Réglages). */
  siteName: string;
  title?: string;
  description?: string;
  /** Chemin de la page, ex. "/products/psaume-23" (sert d'URL canonique). */
  path: string;
  image?: ImageRef;
  /** Titre complet, sans le suffixe « | Nom de la boutique » (page d'accueil). */
  absoluteTitle?: string;
}): Metadata {
  const share = image?.src ? image : DEFAULT_SHARE_IMAGE;
  const desc = description ? clamp(description) : undefined;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title: absoluteTitle ?? title,
      description: desc,
      url: path,
      siteName,
      locale: siteConfig.locale.replace("-", "_"),
      type: "website",
      images: [{ url: encodeURI(share.src), alt: share.alt || siteName }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Première image « forte » d'une page (bandeau, texte + image), pour le partage. */
export const pageShareImage = (sections: Section[]): ImageRef | undefined => {
  for (const s of sections) if ((s.type === "hero" || s.type === "textImage") && s.image.src) return s.image;
  return undefined;
};

/**
 * Description unique par produit : beaucoup de fiches partagent la même accroche
 * (ex. toutes les déclinaisons d'un même modèle), on y ajoute donc le nom et les prix.
 */
export function productDescription(p: Product) {
  const prices = p.variants.filter((v) => v.available).map((v) => v.price);
  const from = prices.length ? Math.min(...prices) : undefined;
  const labels = p.variants.map((v) => v.label).filter(Boolean);
  const offer = [labels.length > 1 ? `${p.optionName || "Choix"} : ${labels.join(", ")}` : "", from != null ? `${labels.length > 1 ? "dès " : ""}${formatPrice(from)}` : ""]
    .filter(Boolean)
    .join(", ");
  const excerpt = p.excerpt.toLowerCase().includes(p.title.toLowerCase()) ? p.excerpt : `${p.title} — ${p.excerpt}`;
  return clamp(`${excerpt.replace(/\.?\s*$/, ".")}${offer ? ` ${offer.charAt(0).toUpperCase()}${offer.slice(1)}.` : ""}`);
}
