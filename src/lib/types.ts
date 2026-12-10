import type { FabricGround, FabricMotif } from "./customization";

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

// ─── Rendez-vous et annonces ─────────────────────────────────

/**
 * Évènement (marché de créateurs, salon…) ou annonce (future collection, futur produit).
 * Dates ISO « AAAA-MM-JJ ». Sans date : annonce « Bientôt », affichée tant qu'elle est publiée.
 */
export type ShopEvent = {
  slug: string;
  kind: "event" | "collection" | "product";
  /** Petit intitulé au-dessus du nom (sinon, libellé par défaut selon le type). */
  label?: string;
  title: string;
  startDate?: string;
  endDate?: string;
  hours?: string;
  place?: string;
  city?: string;
  text?: string;
  image?: ImageRef;
  /** Photos du stand, ajoutées après l'évènement. */
  photos: ImageRef[];
  cta?: Link;
};

// ─── Personnalisation (pièce sur demande) ────────────────────

/**
 * Taille d'un modèle (S, M, L…). Les maxima décrivent le livre qu'elle accueille :
 * au-delà, le site conseille la taille suivante.
 */
export type CustomSize = {
  /** Identifiant stable dérivé du libellé ("S" → "s"). */
  id: string;
  label: string;
  /** Ex. « Livre de poche, petit carnet (A6) ». */
  guide?: string;
  maxHeight?: number;
  maxWidth?: number;
  maxThickness?: number;
  /** Prix en euros. */
  price: number;
};

/** Silhouette dessinée dans l'aperçu : couverture de face, ou pochette ouverte en haut. */
export type CustomShape = "cover" | "pouch";

/** Modèle proposé à la personnalisation (couverture, pochette…). */
export type CustomModel = {
  slug: string;
  title: string;
  description?: string;
  shape: CustomShape;
  /** Photo du modèle (une pièce déjà cousue). */
  image: ImageRef;
  /** De la plus petite à la plus grande. */
  sizes: CustomSize[];
  /** Suppléments en euros. */
  ruffleExtra: number;
  embroideryExtra: number;
  embroideryMaxLength: number;
};

/**
 * Rendu schématique d'un tissu dans l'aperçu (couleurs #rrggbb), de bas en haut :
 * couleur de fond, fond à motif facultatif (`ground` : vichy, rayures, pois), puis le
 * motif principal. `accent` : 2e couleur du motif (cœur des fleurs, feuilles, queues…).
 */
export type FabricLook = {
  motif: FabricMotif;
  background: string;
  ground?: { motif: Exclude<FabricGround, "plain">; color: string };
  color: string;
  accent?: string;
};

/** Tissu disponible pour la personnalisation (extérieur ou doublure). */
export type Fabric = { slug: string; title: string; description?: string; image: ImageRef; look: FabricLook };

/** Fil à broder ; `color` = code hexadécimal de la pastille. */
export type EmbroideryThread = { slug: string; title: string; color: string };

// ─── Pages ───────────────────────────────────────────────────
// Dans les titres, *un mot* entre astérisques s'affiche en italique.


export type HeroSection = {
  type: "hero";
  variant: "split" | "editorial" | "arch" | "overlay" | "panel" | "framed";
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

export type ValueItem = { label: string; text?: string };

export type ValuesSection = { type: "values"; title: string; intro?: string; items: ValueItem[]; cta?: Link };

export type ManifestoSection = {
  type: "manifesto";
  eyebrow?: string;
  statement: string;
  text?: string;
  signature?: string;
  valuesTitle?: string;
  values: ValueItem[];
};

export type CtaSection = { type: "cta"; title: string; text?: string; cta?: Link; secondaryCta?: Link; size: "large" | "compact"; image?: ImageRef };

/** Prochains rendez-vous / annonces (déjà sélectionnés au build ; vide → section masquée). */
export type UpcomingEventsSection = { type: "upcomingEvents"; eyebrow?: string; title?: string; events: ShopEvent[] };

/** Derniers évènements passés, avec les photos du stand (vide → section masquée). */
export type PastEventsSection = { type: "pastEvents"; eyebrow?: string; title?: string; intro?: string; events: ShopEvent[]; cta?: Link };

/** Personnalisation : modèle, taille et mesures, tissus, bordure, broderie, puis paiement. */
export type CustomizerSection = {
  type: "customizer";
  eyebrow?: string;
  title: string;
  intro?: string;
  /** Mention « aperçu non contractuel », toujours affichée sous l'aperçu. */
  note: string;
  /** Texte au-dessus du bouton de paiement. */
  orderNote?: string;
  models: CustomModel[];
  fabrics: Fabric[];
  threads: EmbroideryThread[];
};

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
  | CtaSection
  | UpcomingEventsSection
  | PastEventsSection
  | CustomizerSection;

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
