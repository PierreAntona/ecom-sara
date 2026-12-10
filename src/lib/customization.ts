/**
 * Personnalisation : logique pure, partagée par la page (aperçu, guide des tailles)
 * et l'API de paiement (prix relu dans le catalogue).
 */
import type { CustomModel, CustomSize, EmbroideryThread, Fabric } from "./types";

/** Motifs dessinés dans l'aperçu (components/customizer/fabric-motifs.tsx), du plus simple au plus figuratif. */
export const FABRIC_MOTIFS = [
  { value: "plain", label: "Uni" },
  { value: "dots", label: "Pois" },
  { value: "stripes", label: "Rayures" },
  { value: "gingham", label: "Vichy" },
  { value: "plaid", label: "Écossais / madras" },
  { value: "smallFlowers", label: "Fleurettes" },
  { value: "flowers", label: "Grandes fleurs et feuillage" },
  { value: "toile", label: "Toile (dessin au trait, une couleur)" },
  { value: "cherries", label: "Cerises" },
  { value: "strawberries", label: "Fraises" },
] as const;

export type FabricMotif = (typeof FABRIC_MOTIFS)[number]["value"];
export const isFabricMotif = (v: string): v is FabricMotif => FABRIC_MOTIFS.some((m) => m.value === v);

/** Fonds à motif, dessinés sous le motif principal (ex. vichy sous des cerises). */
export const FABRIC_GROUNDS = [
  { value: "plain", label: "Uni (couleur du fond seule)" },
  { value: "gingham", label: "Vichy" },
  { value: "stripes", label: "Rayures" },
  { value: "dots", label: "Pois" },
] as const;

export type FabricGround = (typeof FABRIC_GROUNDS)[number]["value"];
export const isFabricGround = (v: string): v is FabricGround => FABRIC_GROUNDS.some((m) => m.value === v);

// ─── Choix du visiteur et prix ───────────────────────────────

/** Bordure froufrou : aucune, ou dans le tissu extérieur ou celui de la doublure. */
export type Ruffle = "none" | "exterior" | "lining";

/** Mesures du livre, en cm. */
export type Dimensions = { height: number; width: number; thickness: number };

export type CustomChoice = {
  model: string;
  size: string;
  dimensions: Dimensions;
  exterior: string;
  lining: string;
  ruffle: Ruffle;
  embroidery?: { text: string; thread: string };
  comment: string;
};

export type CustomCatalog = { models: readonly CustomModel[]; fabrics: readonly Fabric[]; threads: readonly EmbroideryThread[] };

/** Pièce entièrement choisie, relue dans le catalogue, avec son prix. */
export type CustomOrder = {
  model: CustomModel;
  size: CustomSize;
  dimensions: Dimensions;
  exterior: Fabric;
  lining: Fabric;
  ruffle: Ruffle;
  embroidery?: { text: string; thread: EmbroideryThread };
  comment: string;
  price: number;
};

/** Limite de Stripe pour une métadonnée : le mot est conservé avec le paiement. */
export const COMMENT_MAX = 500;
/** Mesure maximale acceptée (cm), pour écarter les fautes de frappe. */
export const DIMENSION_MAX = 100;

/** Prix en euros : taille + suppléments. */
export function customPrice(model: CustomModel, size: CustomSize, ruffle: Ruffle, embroidered: boolean) {
  const total = size.price + (ruffle !== "none" ? model.ruffleExtra : 0) + (embroidered ? model.embroideryExtra : 0);
  return Math.round(total * 100) / 100;
}

/** Le livre entre-t-il dans cette taille ? (un maximum non renseigné ne limite pas) */
export function fitsSize(size: CustomSize, d: Dimensions) {
  return (size.maxHeight == null || d.height <= size.maxHeight) && (size.maxWidth == null || d.width <= size.maxWidth) && (size.maxThickness == null || d.thickness <= size.maxThickness);
}

/** Plus petite taille qui accueille le livre (tailles rangées de la plus petite à la plus grande). */
export const fittingSize = (model: CustomModel, d: Dimensions) => model.sizes.find((s) => fitsSize(s, d));

const validDimension = (n: number) => Number.isFinite(n) && n > 0 && n <= DIMENSION_MAX;
export const validDimensions = (d: Dimensions) => validDimension(d.height) && validDimension(d.width) && validDimension(d.thickness);

/** 15.5 → "15,5" */
export const formatCm = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

/** « jusqu'à 22 × 16 cm, 4 cm d'épaisseur » (vide si la taille n'a pas de maximum). */
export function sizeLimits(size: CustomSize) {
  const hw = size.maxHeight != null && size.maxWidth != null ? `${formatCm(size.maxHeight)} × ${formatCm(size.maxWidth)} cm` : "";
  const t = size.maxThickness != null ? `${formatCm(size.maxThickness)} cm d'épaisseur` : "";
  return hw || t ? `jusqu'à ${[hw, t].filter(Boolean).join(", ")}` : "";
}

/** Texte à broder nettoyé : une seule ligne, espaces simples. */
export const cleanEmbroidery = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * Relit un choix dans le catalogue et calcule le prix. Utilisé par la page (pour
 * guider le visiteur) et par le serveur (qui ne fait jamais confiance au navigateur).
 * Renvoie le premier problème rencontré, dans l'ordre des étapes.
 */
export function resolveCustomChoice(catalog: CustomCatalog, choice: CustomChoice): { ok: true; order: CustomOrder } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });
  const gone = "n'est plus proposé : recharge la page pour voir les choix à jour.";

  if (!choice.model) return fail("Choisis un modèle.");
  const model = catalog.models.find((m) => m.slug === choice.model);
  if (!model) return fail(`Ce modèle ${gone}`);

  if (!choice.size) return fail("Choisis une taille.");
  const size = model.sizes.find((s) => s.id === choice.size);
  if (!size) return fail(`Cette taille ${gone}`);

  const d = choice.dimensions;
  if (!validDimensions(d)) return fail(`Indique la hauteur, la largeur et l'épaisseur de ton livre, en cm (${DIMENSION_MAX} cm maximum).`);
  if (!fitsSize(size, d)) {
    const better = fittingSize(model, d);
    return fail(`Ces mesures dépassent la taille ${size.label}${better ? ` : choisis plutôt la taille ${better.label}.` : " : écris-moi pour une taille sur mesure."}`);
  }

  if (!choice.exterior) return fail("Choisis le tissu extérieur.");
  const exterior = catalog.fabrics.find((t) => t.slug === choice.exterior);
  if (!exterior) return fail(`Ce tissu ${gone}`);
  if (!choice.lining) return fail("Choisis le tissu de la doublure.");
  const lining = catalog.fabrics.find((t) => t.slug === choice.lining);
  if (!lining) return fail(`Ce tissu ${gone}`);

  let embroidery: CustomOrder["embroidery"];
  if (choice.embroidery) {
    const text = cleanEmbroidery(choice.embroidery.text);
    if (!text) return fail("Écris le texte à broder.");
    if ([...text].length > model.embroideryMaxLength) return fail(`Le texte à broder est trop long (${model.embroideryMaxLength} caractères maximum).`);
    if (!choice.embroidery.thread) return fail("Choisis la couleur du fil à broder.");
    const thread = catalog.threads.find((t) => t.slug === choice.embroidery?.thread);
    if (!thread) return fail(`Cette couleur de fil ${gone}`);
    embroidery = { text, thread };
  }

  const comment = choice.comment.replace(/\r\n?/g, "\n").trim();
  if (comment.length > COMMENT_MAX) return fail(`Ton message est trop long (${COMMENT_MAX} caractères maximum).`);

  const dimensions = { height: Math.round(d.height * 10) / 10, width: Math.round(d.width * 10) / 10, thickness: Math.round(d.thickness * 10) / 10 };
  return {
    ok: true,
    order: { model, size, dimensions, exterior, lining, ruffle: choice.ruffle, embroidery, comment, price: customPrice(model, size, choice.ruffle, !!embroidery) },
  };
}

/** Récapitulatif d'une pièce, une ligne par choix (paiement Stripe, emails de commande). */
export function customOrderDetails(o: Pick<CustomOrder, "size" | "dimensions" | "exterior" | "lining" | "ruffle" | "embroidery">): string[] {
  const d = o.dimensions;
  return [
    `Taille ${o.size.label}, livre de ${formatCm(d.height)} × ${formatCm(d.width)} × ${formatCm(d.thickness)} cm (hauteur × largeur × épaisseur)`,
    `Tissu extérieur : ${o.exterior.title}`,
    `Doublure : ${o.lining.title}`,
    o.ruffle === "none" ? "Sans bordure froufrou" : `Bordure froufrou dans le tissu ${o.ruffle === "exterior" ? "extérieur" : "de la doublure"}`,
    o.embroidery ? `Broderie « ${o.embroidery.text} », fil ${o.embroidery.thread.title}` : "Sans broderie",
  ];
}
