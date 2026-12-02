/**
 * Types de l'application. Le contenu brut (fichiers Keystatic dans content/)
 * est converti vers ces types par src/lib/content.ts : les composants ne
 * dépendent jamais du format de stockage.
 */

/** Image servie depuis public/ (chemin absolu, ex. /images/products/x/1.jpg). */
export type ImageRef = { src: string; alt: string };

export type Link = { label: string; href: string };

// ─── Catalogue ───────────────────────────────────────────────

export type Variant = {
  /** Identifiant stable dérivé du libellé (ex. "a4", "unique"). */
  id: string;
  /** "" si le produit n'a qu'un seul choix. */
  label: string;
  price: number;
  compareAtPrice?: number;
  available: boolean;
  shippingNote?: string;
};

export type ProductDetail = { title: string; body: string };

export type Product = {
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown */
  description: string;
  /** Blocs du produit, ou à défaut ceux de sa catégorie. */
  details: ProductDetail[];
  images: ImageRef[];
  category: string;
  collections: string[];
  optionName: string;
  variants: Variant[];
  featured: boolean;
  shippingIncluded: boolean;
  publishedAt: string;
};

export type Category = { slug: string; title: string; description: string; order: number; details: ProductDetail[]; cover?: ImageRef };

export type Collection = { slug: string; title: string; description: string };

// ─── Pages ───────────────────────────────────────────────────
// Dans les titres, *un mot* entre astérisques s'affiche en italique.

export type IconName = "sparkle" | "heart" | "pencil" | "dove" | "flower" | "gift" | "truck" | "leaf" | "cross" | "sun" | "scissors";

export type HeroSection = {
  type: "hero";
  variant: "split" | "editorial" | "arch";
  eyebrow?: string;
  title: string;
  text?: string;
  cta?: Link;
  image: ImageRef;
};

export type TextImageSection = {
  type: "textImage";
  eyebrow?: string;
  title?: string;
  body: string;
  highlights: { label: string; value: string }[];
  image: ImageRef;
  imagePosition: "left" | "right";
  cta?: Link;
};

export type TextSection = {
  type: "text";
  eyebrow?: string;
  title?: string;
  lead?: string;
  body: string;
  layout: "default" | "split";
  toc: boolean;
};

export type QuoteSection = { type: "quote"; quote: string; cite?: string; variant: "card" | "band" };

export type ProductGridSection = {
  type: "productGrid";
  eyebrow?: string;
  title: string;
  body?: string;
  /** Produits déjà résolus. */
  products: Product[];
  layout: "grid" | "carousel" | "mosaic";
  cta?: Link;
};

export type CategoriesSection = { type: "categories"; eyebrow?: string; title: string; intro?: string; categories: (Category & { count: number })[] };

export type OffersSection = {
  type: "offers";
  eyebrow?: string;
  title: string;
  intro?: string;
  items: { title: string; text: string; image: ImageRef; cta?: Link }[];
};

export type StatementSection = { type: "statement"; eyebrow?: string; statement: string; text?: string };

export type ValueItem = { icon: IconName; label: string; text?: string };

export type ValuesSection = { type: "values"; title: string; intro?: string; items: ValueItem[] };

export type ManifestoSection = {
  type: "manifesto";
  eyebrow?: string;
  statement: string;
  text?: string;
  signature?: string;
  valuesTitle?: string;
  values: ValueItem[];
};

export type CtaSection = { type: "cta"; title: string; text?: string; cta?: Link; secondaryCta?: Link };

export type Section =
  | HeroSection
  | TextImageSection
  | TextSection
  | QuoteSection
  | ProductGridSection
  | CategoriesSection
  | OffersSection
  | StatementSection
  | ValuesSection
  | ManifestoSection
  | CtaSection;

export type Page = { slug: string; title: string; description?: string; sections: Section[] };

// ─── Réglages ────────────────────────────────────────────────

export type ShippingRate = { id: string; label: string; price: number; freeAbove?: number; minDays?: number; maxDays?: number };

export type Settings = {
  name: string;
  announcement?: string;
  description: string;
  contactEmail: string;
  socials: Link[];
  mainNav: Link[];
  footerNav: Link[];
  shippingRates: ShippingRate[];
  orderEmail: OrderEmailTexts;
};

/** Textes personnels de l'email de confirmation (Réglages). */
export type OrderEmailTexts = {
  /** Paragraphes du message de remerciement. */
  intro: string[];
  nextSteps: string;
  signOff: string;
  signature: string;
};
