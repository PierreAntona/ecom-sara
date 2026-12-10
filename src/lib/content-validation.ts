import { existsSync } from "node:fs";
import path from "node:path";
import type { Content } from "./content";

/**
 * Vérifie la cohérence du contenu (lancé par `pnpm test`, donc en CI) :
 * ce que l'admin ne peut pas garantir seule (images présentes, liens entre
 * contenus, déclinaisons en double…). Renvoie la liste des problèmes.
 */
export function validateContent(c: Content): string[] {
  const errors: string[] = [];
  const dup = (list: string[]) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
  const reserved = ["products", "categories", "collections", "panier", "commande", "api", "keystatic"];
  const publicFile = (src: string) => existsSync(path.join(process.cwd(), "public", decodeURI(src)));
  // L'admin (Keystatic) cherche les images d'une fiche dans « <dossier>/<adresse de la fiche>/ » :
  // rangée ailleurs, une image lui paraît absente et il refuse d'enregistrer la fiche.
  const inEntryFolder = (where: string, srcs: (string | undefined)[], base: string, slug: string) => {
    for (const src of srcs)
      if (src && !src.startsWith(`${base}${slug}/`)) errors.push(`${where} : l'image ${src} doit être rangée dans ${base}${slug}/ (sinon l'admin refuse d'enregistrer)`);
  };

  for (const p of c.pages) if (reserved.includes(p.slug)) errors.push(`Page « ${p.title} » : l'adresse /${p.slug} est réservée`);

  for (const cat of c.categories) {
    if (cat.cover && !publicFile(cat.cover.src)) errors.push(`Catégorie « ${cat.slug} » : image introuvable ${cat.cover.src}`);
    // Sans image choisie, le médaillon reprend une photo de produit : rien à vérifier.
    if (cat.cover?.src.startsWith("/images/categories/")) inEntryFolder(`Catégorie « ${cat.slug} »`, [cat.cover.src], "/images/categories/", cat.slug);
  }

  const categories = new Set(c.categories.map((x) => x.slug));
  const collections = new Set(c.collections.map((x) => x.slug));
  for (const p of c.products) {
    const where = `Produit « ${p.slug} »`;
    if (!p.images.length) errors.push(`${where} : aucune image`);
    for (const img of p.images) if (!publicFile(img.src)) errors.push(`${where} : image introuvable ${img.src}`);
    inEntryFolder(where, p.images.map((i) => i.src), "/images/products/", p.slug);
    if (!p.variants.length) errors.push(`${where} : aucun prix`);
    for (const id of dup(p.variants.map((v) => v.id))) errors.push(`${where} : deux choix portent le même libellé (« ${id} »)`);
    if (p.variants.length > 1 && p.variants.some((v) => !v.label)) errors.push(`${where} : chaque choix doit avoir un libellé`);
    for (const v of p.variants) {
      if (!(v.price > 0)) errors.push(`${where} / ${v.label || "choix unique"} : prix invalide`);
      if (Math.round(v.price * 100) !== Math.round(v.price * 1000) / 10) errors.push(`${where} / ${v.label} : plus de 2 décimales`);
    }
    if (!categories.has(p.category)) errors.push(`${where} : catégorie inconnue « ${p.category} »`);
    for (const col of p.collections) if (!collections.has(col)) errors.push(`${where} : collection inconnue « ${col} »`);
  }

  for (const page of [c.home, ...c.pages])
    for (const s of page.sections) {
      const imgs =
        s.type === "hero" || s.type === "textImage" ? [s.image] : s.type === "offers" ? s.items.map((i) => i.image) : s.type === "cta" && s.image ? [s.image] : [];
      for (const img of imgs) if (!img.src || !publicFile(img.src)) errors.push(`Page « ${page.slug || "accueil"} » : image introuvable ${img.src}`);
      if (page !== c.home) inEntryFolder(`Page « ${page.slug} »`, imgs.map((i) => i.src), "/images/pages/", page.slug);
    }

  for (const e of c.events) {
    const where = `Rendez-vous « ${e.slug} »`;
    const eventImages = [...(e.image ? [e.image] : []), ...e.photos];
    for (const img of eventImages) if (!publicFile(img.src)) errors.push(`${where} : image introuvable ${img.src}`);
    inEntryFolder(where, eventImages.map((i) => i.src), "/images/events/", e.slug);
    if (e.endDate && !e.startDate) errors.push(`${where} : date de fin sans date de début`);
    if (e.endDate && e.startDate && e.endDate < e.startDate) errors.push(`${where} : la date de fin précède la date de début`);
    if (e.kind === "event" && !e.startDate) errors.push(`${where} : un évènement doit avoir une date`);
  }

  // Personnalisation
  const { models, fabrics, threads } = c.customization;
  for (const m of models) {
    const where = `Modèle « ${m.slug} »`;
    if (!m.image.src || !publicFile(m.image.src)) errors.push(`${where} : photo introuvable ${m.image.src}`);
    inEntryFolder(where, [m.image.src], "/images/personnalisation/modeles/", m.slug);
    if (!m.sizes.length) errors.push(`${where} : au moins une taille`);
    for (const id of dup(m.sizes.map((s) => s.id))) errors.push(`${where} : deux tailles portent le même libellé (« ${id} »)`);
    for (const s of m.sizes) {
      if (!(s.price > 0)) errors.push(`${where} / taille ${s.label} : prix invalide`);
      if (Math.round(s.price * 100) !== Math.round(s.price * 1000) / 10) errors.push(`${where} / taille ${s.label} : plus de 2 décimales`);
    }
  }
  const hex = /^#[0-9a-f]{6}$/i;
  for (const t of fabrics) {
    if (!t.image.src || !publicFile(t.image.src)) errors.push(`Tissu « ${t.slug} » : photo introuvable ${t.image.src}`);
    inEntryFolder(`Tissu « ${t.slug} »`, [t.image.src], "/images/personnalisation/tissus/", t.slug);
    for (const c of [t.look.background, t.look.color, ...(t.look.accent ? [t.look.accent] : [])]) if (!hex.test(c)) errors.push(`Tissu « ${t.slug} » : couleur d'aperçu invalide ${c}`);
    if (t.look.ground && !hex.test(t.look.ground.color)) errors.push(`Tissu « ${t.slug} » : couleur du fond à motif manquante ou invalide (${t.look.ground.color || "vide"})`);
  }
  for (const t of threads) if (!hex.test(t.color)) errors.push(`Fil « ${t.slug} » : couleur invalide ${t.color}`);
  const usesCustomizer = [c.home, ...c.pages].some((page) => page.sections.some((s) => s.type === "customizer"));
  if (usesCustomizer && (!models.length || !fabrics.length)) errors.push("Personnalisation : au moins un modèle proposé et un tissu en stock");

  if (!c.settings.shippingRates.length) errors.push("Réglages : au moins un tarif de livraison");
  if (c.settings.shippingRates.length > 5) errors.push("Réglages : 5 tarifs de livraison maximum (limite Stripe)");
  return errors;
}
