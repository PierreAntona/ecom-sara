import "server-only";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";
import { siteConfig } from "@/config/site";
import { isFabricGround, isFabricMotif } from "./customization";
import { selectPast, selectUpcoming, todayIso, type UpcomingSource } from "./events";
import type {
  Category,
  Collection,
  CustomModel,
  EmbroideryThread,
  Fabric,
  ImageRef,
  Link,
  Page,
  Product,
  ProductDetail,
  Section,
  Settings,
  ShopEvent,
} from "./types";

/**
 * Lecture du contenu (dossier content/, édité via Keystatic) et conversion
 * vers les types de l'application. Lu une seule fois par build/processus ;
 * en dev, relu à chaque requête pour voir les modifications immédiatement.
 */

const reader = createReader(process.cwd(), keystaticConfig);

/** "A4" → "a4", "" → "unique" (identifiant stable de déclinaison). */
export const variantId = (label: string) =>
  label
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "unique";

const opt = (s: string | null | undefined) => (s && s.trim() ? s.trim() : undefined);
const toLink = (l: { label: string; href: string } | null | undefined): Link | undefined =>
  l && l.label.trim() && l.href.trim() ? { label: l.label.trim(), href: l.href.trim() } : undefined;
const toImage = (i: { src: string | null; alt: string }): ImageRef => ({ src: i.src ?? "", alt: i.alt ?? "" });
const toDetails = (d: readonly { title: string; body: string }[]): ProductDetail[] =>
  d.filter((x) => x.title.trim() && x.body.trim()).map((x) => ({ title: x.title.trim(), body: x.body }));

export type Content = {
  settings: Settings;
  products: Product[];
  categories: Category[];
  collections: Collection[];
  pages: Page[];
  home: Page;
  /** Rendez-vous et annonces publiés (à venir et passés). */
  events: ShopEvent[];
  /** Personnalisation : modèles proposés, tissus et fils en stock. */
  customization: { models: CustomModel[]; fabrics: Fabric[]; threads: EmbroideryThread[] };
};

async function load(): Promise<Content> {
  const [settingsRaw, homeRaw, productEntries, categoryEntries, collectionEntries, pageEntries, eventEntries, modelEntries, fabricEntries, threadEntries] = await Promise.all([
    reader.singletons.settings.readOrThrow(),
    reader.singletons.homepage.readOrThrow(),
    reader.collections.products.all({ resolveLinkedFiles: true }),
    reader.collections.categories.all(),
    reader.collections.collections.all(),
    reader.collections.pages.all(),
    reader.collections.events.all(),
    reader.collections.customModels.all(),
    reader.collections.fabrics.all(),
    reader.collections.embroideryThreads.all(),
  ]);

  const categoriesBase = categoryEntries
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      description: entry.description,
      order: entry.order ?? 10,
      details: toDetails(entry.details),
      image: entry.image ? { src: entry.image, alt: entry.title } : undefined,
    }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  const catDetails = new Map(categoriesBase.map((c) => [c.slug, c.details]));

  const products: Product[] = productEntries
    .filter(({ entry }) => entry.published)
    .map(({ slug, entry }) => {
      const own = toDetails(entry.details);
      return {
        slug,
        title: entry.title,
        excerpt: entry.excerpt,
        description: entry.description,
        details: own.length ? own : (catDetails.get(entry.category ?? "") ?? []),
        images: entry.images.map(toImage).filter((i) => i.src),
        category: entry.category ?? "",
        collections: entry.collections.filter((c): c is string => !!c),
        optionName: entry.optionName.trim(),
        variants: entry.variants.map((v) => ({
          id: variantId(v.label),
          label: v.label.trim(),
          price: v.price ?? 0,
          compareAtPrice: v.compareAtPrice ?? undefined,
          available: v.available,
          shippingNote: opt(v.shippingNote),
        })),
        featured: entry.featured,
        shippingIncluded: entry.shippingIncluded,
        publishedAt: entry.publishedAt ?? "1970-01-01",
      };
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));

  // Couverture de catégorie = son image, sinon la vignette de son produit le plus récent
  const categories: Category[] = categoriesBase.map(({ image, ...c }) => ({ ...c, cover: image ?? products.find((p) => p.category === c.slug)?.images[0] }));

  const collections: Collection[] = collectionEntries
    .map(({ slug, entry }) => ({ slug, title: entry.title, description: entry.description }))
    .sort((a, b) => a.title.localeCompare(b.title));

  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const events: ShopEvent[] = eventEntries
    .filter(({ entry }) => entry.published)
    .map(({ slug, entry }) => {
      const image = entry.image.src ? toImage(entry.image) : undefined;
      return {
        slug,
        kind: entry.kind as ShopEvent["kind"],
        label: opt(entry.label),
        title: entry.title,
        startDate: entry.startDate ?? undefined,
        endDate: entry.endDate ?? undefined,
        hours: opt(entry.hours),
        place: opt(entry.place),
        city: opt(entry.city),
        text: opt(entry.text),
        image,
        photos: entry.photos.map(toImage).filter((i) => i.src),
        cta: toLink(entry.cta),
      };
    });
  const byOrder = <T extends { entry: { order: number | null; title: string } }>(a: T, b: T) =>
    (a.entry.order ?? 10) - (b.entry.order ?? 10) || a.entry.title.localeCompare(b.entry.title);
  const models: CustomModel[] = modelEntries
    .filter(({ entry }) => entry.published)
    .sort(byOrder)
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      description: opt(entry.description),
      shape: entry.shape === "pouch" ? "pouch" : "cover",
      image: toImage(entry.image),
      sizes: entry.sizes.map((size) => ({
        id: variantId(size.label),
        label: size.label.trim(),
        guide: opt(size.guide),
        maxHeight: size.maxHeight ?? undefined,
        maxWidth: size.maxWidth ?? undefined,
        maxThickness: size.maxThickness ?? undefined,
        price: size.price ?? 0,
      })),
      ruffleExtra: entry.ruffleExtra ?? 0,
      embroideryExtra: entry.embroideryExtra ?? 0,
      embroideryMaxLength: entry.embroideryMaxLength ?? 20,
    }));
  const fabrics: Fabric[] = fabricEntries
    .filter(({ entry }) => entry.available)
    .sort(byOrder)
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      description: opt(entry.description),
      image: toImage(entry.image),
      look: {
        motif: isFabricMotif(entry.look.motif) ? entry.look.motif : "plain",
        background: entry.look.background.trim(),
        ground:
          isFabricGround(entry.look.ground) && entry.look.ground !== "plain"
            ? { motif: entry.look.ground, color: entry.look.groundColor.trim() }
            : undefined,
        color: entry.look.color.trim(),
        accent: opt(entry.look.accent),
      },
    }));
  const threads: EmbroideryThread[] = threadEntries
    .filter(({ entry }) => entry.available)
    .sort(byOrder)
    .map(({ slug, entry }) => ({ slug, title: entry.title, color: entry.color.trim() }));
  const customization = { models, fabrics, threads };

  // « À venir » / « passé » décidé au build (le navigateur masque ensuite ce qui est dépassé)
  const today = todayIso(siteConfig.timeZone);

  type RawSections = (typeof homeRaw)["sections"];
  const toSections = (raw: RawSections): Section[] =>
    raw.map((block): Section => {
      switch (block.discriminant) {
        case "hero": {
          const b = block.value as Extract<RawSections[number], { discriminant: "hero" }>["value"];
          return { type: "hero", variant: b.variant as "split", eyebrow: opt(b.eyebrow), title: b.title, text: opt(b.text), cta: toLink(b.cta), image: toImage(b.image) };
        }
        case "textImage": {
          const b = block.value as Extract<RawSections[number], { discriminant: "textImage" }>["value"];
          return {
            type: "textImage",
            eyebrow: opt(b.eyebrow),
            title: opt(b.title),
            body: b.body,
            highlights: b.highlights.filter((h) => h.label && h.value),
            image: toImage(b.image),
            imagePosition: b.imagePosition as "left" | "right",
            cta: toLink(b.cta),
          };
        }
        case "text": {
          const b = block.value as Extract<RawSections[number], { discriminant: "text" }>["value"];
          return { type: "text", eyebrow: opt(b.eyebrow), title: opt(b.title), lead: opt(b.lead), body: b.body, layout: b.layout as "default", toc: b.toc };
        }
        case "quote": {
          const b = block.value as Extract<RawSections[number], { discriminant: "quote" }>["value"];
          return { type: "quote", quote: b.quote, cite: opt(b.cite), variant: b.variant as "band" };
        }
        case "productGrid": {
          const b = block.value as Extract<RawSections[number], { discriminant: "productGrid" }>["value"];
          const list =
            b.source === "featured"
              ? products.filter((p) => p.featured)
              : b.source === "category"
                ? products.filter((p) => p.category === b.category)
                : b.source === "collection"
                  ? products.filter((p) => b.collection && p.collections.includes(b.collection))
                  : b.source === "selection"
                    ? b.products.map((s) => (s ? bySlug.get(s) : undefined)).filter((p): p is Product => !!p)
                    : products;
          return {
            type: "productGrid",
            eyebrow: opt(b.eyebrow),
            title: b.title,
            body: opt(b.body),
            products: list.slice(0, b.limit ?? 8),
            layout: b.layout as "grid",
            cta: toLink(b.cta),
          };
        }
        case "categories": {
          const b = block.value as Extract<RawSections[number], { discriminant: "categories" }>["value"];
          return {
            type: "categories",
            eyebrow: opt(b.eyebrow),
            title: b.title,
            intro: opt(b.intro),
            categories: categories.map((c) => ({ ...c, count: products.filter((p) => p.category === c.slug).length })).filter((c) => c.count > 0),
          };
        }
        case "offers": {
          const b = block.value as Extract<RawSections[number], { discriminant: "offers" }>["value"];
          return {
            type: "offers",
            eyebrow: opt(b.eyebrow),
            title: b.title,
            intro: opt(b.intro),
            items: b.items.map((i) => ({ title: i.title, text: i.text, image: toImage(i.image), cta: toLink(i.cta) })),
          };
        }
        case "statement": {
          const b = block.value as Extract<RawSections[number], { discriminant: "statement" }>["value"];
          return { type: "statement", eyebrow: opt(b.eyebrow), statement: b.statement, text: opt(b.text) };
        }
        case "values": {
          const b = block.value as Extract<RawSections[number], { discriminant: "values" }>["value"];
          return {
            type: "values",
            title: b.title,
            intro: opt(b.intro),
            items: b.items.map((i) => ({ label: i.label, text: opt(i.text) })),
            cta: toLink(b.cta),
          };
        }
        case "manifesto": {
          const b = block.value as Extract<RawSections[number], { discriminant: "manifesto" }>["value"];
          return {
            type: "manifesto",
            eyebrow: opt(b.eyebrow),
            statement: b.statement,
            text: opt(b.text),
            signature: opt(b.signature),
            valuesTitle: opt(b.valuesTitle),
            values: b.values.map((i) => ({ label: i.label, text: opt(i.text) })),
          };
        }
        case "cta": {
          const b = block.value as Extract<RawSections[number], { discriminant: "cta" }>["value"];
          return {
            type: "cta",
            title: b.title,
            text: opt(b.text),
            cta: toLink(b.cta),
            secondaryCta: toLink(b.secondaryCta),
            size: b.size === "compact" ? "compact" : "large",
            image: b.image.src ? toImage(b.image) : undefined,
          };
        }
        case "upcomingEvents": {
          const b = block.value as Extract<RawSections[number], { discriminant: "upcomingEvents" }>["value"];
          return {
            type: "upcomingEvents",
            eyebrow: opt(b.eyebrow),
            title: opt(b.title),
            events: selectUpcoming(events, today, b.source as UpcomingSource, b.limit ?? 1),
          };
        }
        case "pastEvents": {
          const b = block.value as Extract<RawSections[number], { discriminant: "pastEvents" }>["value"];
          return {
            type: "pastEvents",
            eyebrow: opt(b.eyebrow),
            title: opt(b.title),
            intro: opt(b.intro),
            events: selectPast(events, today, b.limit ?? 3),
            cta: toLink(b.cta),
          };
        }
        case "customizer": {
          const b = block.value as Extract<RawSections[number], { discriminant: "customizer" }>["value"];
          return {
            type: "customizer",
            eyebrow: opt(b.eyebrow),
            title: b.title,
            intro: opt(b.intro),
            note: b.note.trim(),
            orderNote: opt(b.orderNote),
            models,
            fabrics,
            threads,
          };
        }
      }
    });

  const pages: Page[] = pageEntries.map(({ slug, entry }) => ({ slug, title: entry.title, description: opt(entry.description), sections: toSections(entry.sections) }));
  const home: Page = { slug: "", title: homeRaw.title || "Accueil", description: opt(homeRaw.description), sections: toSections(homeRaw.sections) };

  const settings: Settings = {
    name: settingsRaw.name,
    announcement: opt(settingsRaw.announcement),
    description: settingsRaw.description,
    contactEmail: settingsRaw.contactEmail,
    socials: settingsRaw.socials.map((s) => ({ label: s.label, href: s.href ?? "" })).filter((s) => s.href),
    mainNav: settingsRaw.mainNav.filter((l) => l.label && l.href),
    footerNav: settingsRaw.footerNav.filter((l) => l.label && l.href),
    shippingRates: settingsRaw.shippingRates.map((r, i) => ({
      id: `rate-${i}`,
      label: r.label,
      price: r.price ?? 0,
      freeAbove: r.freeAbove ?? undefined,
      minDays: r.minDays ?? undefined,
      maxDays: r.maxDays ?? undefined,
    })),
    orderEmail: {
      intro: settingsRaw.orderEmail.intro
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s+/g, " ").trim())
        .filter(Boolean),
      nextSteps: settingsRaw.orderEmail.nextSteps.trim() || "Je prépare ta commande avec soin et je t'écris dès qu'elle part.",
      signOff: settingsRaw.orderEmail.signOff.trim(),
      signature: settingsRaw.orderEmail.signature.trim() || settingsRaw.name,
    },
  };

  return { settings, products, categories, collections, pages, home, events, customization };
}

let cached: Promise<Content> | null = null;

/** Tout le contenu du site (mis en cache hors développement). */
export function getContent(): Promise<Content> {
  if (process.env.NODE_ENV === "development") return load();
  cached ??= load();
  return cached;
}
