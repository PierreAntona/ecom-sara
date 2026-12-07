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

/** Format proposé à la personnalisation (couverture de bible, trousse…). */
export type CustomFormat = {
  slug: string;
  title: string;
  description?: string;
  /** Ex. « Pour une bible d'environ 15 × 22 cm ». */
  dimensions?: string;
  /** Prix indicatif « à partir de », en euros. */
  priceFrom?: number;
  /** Photo du format (une pièce déjà cousue). */
  image: ImageRef;
};

/** Tissu disponible pour la personnalisation. */
export type Fabric = { slug: string; title: string; description?: string; image: ImageRef };

/**
 * Aperçu d'une association format + tissu : photo d'une pièce déjà cousue, ou
 * image générée par IA (scripts/generate-previews.mts) puis validée dans l'admin.
 */
export type CustomPreview = { format: string; fabric: string; image: ImageRef; source: "photo" | "ai" };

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

/** Prochains rendez-vous / annonces (déjà sélectionnés au build ; vide → section masquée). */
export type UpcomingEventsSection = { type: "upcomingEvents"; eyebrow?: string; title?: string; events: ShopEvent[] };

/** Derniers évènements passés, avec les photos du stand (vide → section masquée). */
export type PastEventsSection = { type: "pastEvents"; eyebrow?: string; title?: string; intro?: string; events: ShopEvent[]; cta?: Link };

/** Personnalisation : choix d'un format, d'un tissu, aperçu, puis demande par email. */
export type CustomizerSection = {
  type: "customizer";
  eyebrow?: string;
  title: string;
  intro?: string;
  /** Mention « aperçu non contractuel », toujours affichée sous l'aperçu. */
  note: string;
  /** Texte au-dessus du formulaire de demande. */
  requestIntro?: string;
  formats: CustomFormat[];
  fabrics: Fabric[];
  previews: CustomPreview[];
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
