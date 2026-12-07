/**
 * Personnalisation : logique pure, partagée par la page, l'API de demande et le
 * script de génération des aperçus (scripts/generate-previews.mts, lancé par Node :
 * imports relatifs et types seulement).
 */
import type { CustomFormat, CustomPreview, Fabric } from "./types";

/** Aperçu publié d'une association format + tissu ; une photo passe avant une image IA. */
export function findPreview(previews: readonly CustomPreview[], format: string, fabric: string): CustomPreview | undefined {
  const matches = previews.filter((p) => p.format === format && p.fabric === fabric);
  return matches.find((p) => p.source === "photo") ?? matches[0];
}

/** Associations format + tissu qui n'ont encore aucun aperçu (ni publié ni en attente). */
export function missingPreviews(
  formats: readonly { slug: string }[],
  fabrics: readonly { slug: string }[],
  existing: readonly { format: string; fabric: string }[],
) {
  const done = new Set(existing.map((p) => `${p.format}|${p.fabric}`));
  return formats.flatMap((f) => fabrics.filter((t) => !done.has(`${f.slug}|${t.slug}`)).map((t) => ({ format: f.slug, fabric: t.slug })));
}

/**
 * Consigne envoyée au modèle d'image : 1re image = le format (forme, finitions),
 * 2e image = le tissu. `style` décrit la mise en scène propre à la boutique.
 */
export function previewPrompt(format: Pick<CustomFormat, "title" | "description" | "dimensions">, fabric: Pick<Fabric, "title" | "description">, style: string) {
  const formatInfo = [format.description, format.dimensions].filter(Boolean).join(" ");
  const fabricInfo = fabric.description ? ` (${fabric.description})` : "";
  return [
    `Product photograph of a handmade "${format.title}"${formatInfo ? ` — ${formatInfo}` : ""}, sewn from the fabric "${fabric.title}"${fabricInfo}.`,
    "The first image is the reference for the object: keep its exact shape, proportions, construction and finishing details (ruffles, piping, quilting, lace, bows).",
    "The second image is the fabric: replace the object's main fabric with it, reproducing its colours, print, motif scale and texture faithfully. Keep trims and lining as in the first image unless they clash.",
    style,
    "Realistic, not illustrated. No text, no watermark, no added logo, no people.",
  ].join("\n");
}

// ─── Demande envoyée par le visiteur ─────────────────────────

export type CustomRequest = { format: string; fabric: string; name: string; email: string; comment: string; website: string };

export const COMMENT_MAX = 2000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Valide le corps de la demande (JSON). Renvoie la demande nettoyée ou un message d'erreur. */
export function parseCustomRequest(body: unknown): { ok: true; data: CustomRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Demande invalide." };
  const b = body as Record<string, unknown>;
  const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
  const data: CustomRequest = {
    format: str("format"),
    fabric: str("fabric"),
    name: str("name").replace(/\s+/g, " "),
    email: str("email"),
    comment: str("comment").replace(/\r\n?/g, "\n"),
    website: str("website"),
  };
  if (!data.format || !data.fabric) return { ok: false, error: "Choisis d'abord un format et un tissu." };
  if (!data.name || data.name.length > 80) return { ok: false, error: "Indique ton prénom (80 caractères maximum)." };
  if (data.email.length > 254 || !EMAIL_RE.test(data.email)) return { ok: false, error: "L'adresse email semble incorrecte." };
  if (data.comment.length > COMMENT_MAX) return { ok: false, error: `Le message est trop long (${COMMENT_MAX} caractères maximum).` };
  return { ok: true, data };
}
