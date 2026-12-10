/**
 * Schéma du contenu + interface d'administration (/keystatic).
 *
 * Le contenu est stocké dans des fichiers du repo (dossier content/ et
 * images dans public/images/). En local, l'admin écrit directement sur le
 * disque ; en production, elle commite sur GitHub, ce qui déclenche un
 * redéploiement Vercel (~1 min). Voir docs/CONTENU.md.
 */
import { collection, config, fields, singleton } from "@keystatic/core";
import { FABRIC_GROUNDS, FABRIC_MOTIFS } from "./src/lib/customization";

const repo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO as `${string}/${string}` | undefined;

// ─── Champs réutilisables ────────────────────────────────────

const markdown = (label: string, description?: string) =>
  fields.mdx.inline({ label, description: description ?? "Gras, italique, listes, liens…" });

/** Couleur saisie en code hexadécimal (aperçu dessiné, pastilles). */
const colorField = (label: string, defaultValue: string) =>
  fields.text({
    label,
    description: `Code hexadécimal. Ex. ${defaultValue}`,
    defaultValue,
    validation: { isRequired: true, pattern: { regex: /^#[0-9a-fA-F]{6}$/, message: "Un code du type #7b2338" } },
  });

const link = (label: string) =>
  fields.object(
    {
      label: fields.text({ label: "Texte du bouton" }),
      href: fields.text({ label: "Lien", description: "Ex. /products, /a-propos, https://instagram.com/…, mailto:…" }),
    },
    { label },
  );

const pageImage = (label: string, isRequired = true, description?: string) =>
  fields.object(
    {
      src: fields.image({ label, description, directory: "public/images/pages", publicPath: "/images/pages/", validation: { isRequired } }),
      alt: fields.text({
        label: "Description de l'image",
        description: "Ce que montre la photo, pour les personnes malvoyantes. Laisser vide si purement décorative.",
      }),
    },
    { label },
  );

const eyebrow = fields.text({ label: "Sur-titre", description: "Petit texte au-dessus du titre (optionnel)" });
const title = (label = "Titre") => fields.text({ label, description: "Astuce : *un mot* entre astérisques s'affiche en italique." });

// ─── Sections de page (page builder) ─────────────────────────

const sections = fields.blocks(
  {
    hero: {
      label: "Bandeau d'ouverture",
      itemLabel: (p) => p.fields.title.value || "Bandeau",
      schema: fields.object({
        variant: fields.select({
          label: "Mise en page",
          options: [
            { label: "Texte et image côte à côte", value: "split" },
            { label: "Grand titre centré + photo large", value: "editorial" },
            { label: "Texte + photo en arche", value: "arch" },
            { label: "Photo pleine largeur, texte par-dessus (voile sombre)", value: "overlay" },
            { label: "Photo pleine largeur, texte dans une étiquette", value: "panel" },
            { label: "Texte + photo dans un cadre ornemental", value: "framed" },
          ],
          defaultValue: "split",
        }),
        eyebrow,
        title: title(),
        text: fields.text({ label: "Texte", multiline: true }),
        cta: link("Bouton"),
        image: pageImage("Image"),
      }),
    },
    textImage: {
      label: "Texte + image",
      itemLabel: (p) => p.fields.title.value || "Texte + image",
      schema: fields.object({
        eyebrow,
        title: title(),
        body: markdown("Texte"),
        highlights: fields.array(
          fields.object({ label: fields.text({ label: "Intitulé" }), value: fields.text({ label: "Valeur" }) }),
          { label: "Petite fiche (optionnel)", itemLabel: (p) => `${p.fields.label.value} : ${p.fields.value.value}` },
        ),
        image: pageImage("Image"),
        imagePosition: fields.select({
          label: "Position de l'image",
          options: [
            { label: "À droite", value: "right" },
            { label: "À gauche", value: "left" },
          ],
          defaultValue: "right",
        }),
        cta: link("Bouton"),
      }),
    },
    text: {
      label: "Texte",
      itemLabel: (p) => p.fields.title.value || "Texte",
      schema: fields.object({
        eyebrow,
        title: title(),
        lead: fields.text({ label: "Introduction mise en avant", multiline: true }),
        body: markdown("Texte", "Les titres « ## » alimentent le sommaire si activé."),
        layout: fields.select({
          label: "Mise en page",
          options: [
            { label: "Standard", value: "default" },
            { label: "Titre à gauche, texte à droite", value: "split" },
          ],
          defaultValue: "default",
        }),
        toc: fields.checkbox({ label: "Afficher un sommaire", description: "Utile pour les CGV." }),
      }),
    },
    quote: {
      label: "Citation / verset",
      itemLabel: (p) => p.fields.cite.value || "Citation",
      schema: fields.object({
        quote: fields.text({ label: "Citation", multiline: true }),
        cite: fields.text({ label: "Référence", description: "Ex. Colossiens 3:23" }),
        variant: fields.select({
          label: "Style",
          options: [
            { label: "Encadré", value: "card" },
            { label: "Bandeau pleine largeur", value: "band" },
          ],
          defaultValue: "band",
        }),
      }),
    },
    productGrid: {
      label: "Produits",
      itemLabel: (p) => p.fields.title.value || "Produits",
      schema: fields.object({
        eyebrow,
        title: title(),
        body: markdown("Texte (mise en page mosaïque uniquement)"),
        source: fields.select({
          label: "Quels produits ?",
          options: [
            { label: "Les produits mis en avant", value: "featured" },
            { label: "Les plus récents", value: "latest" },
            { label: "Une catégorie", value: "category" },
            { label: "Une collection", value: "collection" },
            { label: "Une sélection", value: "selection" },
          ],
          defaultValue: "featured",
        }),
        category: fields.relationship({ label: "Catégorie (si « Une catégorie »)", collection: "categories" }),
        collection: fields.relationship({ label: "Collection (si « Une collection »)", collection: "collections" }),
        products: fields.multiRelationship({ label: "Produits (si « Une sélection »)", collection: "products" }),
        limit: fields.integer({ label: "Nombre maximum", defaultValue: 8 }),
        layout: fields.select({
          label: "Mise en page",
          options: [
            { label: "Grille", value: "grid" },
            { label: "Carrousel", value: "carousel" },
            { label: "Mosaïque (4 produits + texte)", value: "mosaic" },
          ],
          defaultValue: "grid",
        }),
        cta: link("Lien « voir plus »"),
      }),
    },
    offers: {
      label: "Offres (2 ou 3 blocs)",
      itemLabel: (p) => p.fields.title.value || "Offres",
      schema: fields.object({
        eyebrow,
        title: title(),
        intro: fields.text({ label: "Introduction", multiline: true }),
        items: fields.array(
          fields.object({
            title: title("Titre du bloc"),
            text: fields.text({ label: "Texte", multiline: true }),
            image: pageImage("Image"),
            cta: link("Bouton"),
          }),
          { label: "Blocs", itemLabel: (p) => p.fields.title.value, validation: { length: { min: 1, max: 3 } } },
        ),
      }),
    },
    categories: {
      label: "Catégories de la boutique",
      itemLabel: (p) => p.fields.title.value || "Catégories",
      schema: fields.object({
        eyebrow,
        title: title(),
        intro: fields.text({ label: "Introduction", multiline: true }),
      }),
    },
    manifesto: {
      label: "Manifeste (lettre + valeurs)",
      itemLabel: (p) => p.fields.eyebrow.value || "Manifeste",
      schema: fields.object({
        eyebrow,
        statement: title("Phrase principale"),
        text: fields.text({ label: "Texte", multiline: true }),
        signature: fields.text({ label: "Signature", description: "Ex. un prénom" }),
        valuesTitle: fields.text({ label: "Titre des valeurs" }),
        values: fields.array(
          fields.object({
            label: fields.text({ label: "Valeur" }),
            text: fields.text({ label: "Explication (optionnel)", multiline: true }),
          }),
          { label: "Valeurs", itemLabel: (p) => p.fields.label.value },
        ),
      }),
    },
    statement: {
      label: "Grande phrase",
      itemLabel: (p) => p.fields.statement.value || "Grande phrase",
      schema: fields.object({
        eyebrow,
        statement: title("Phrase"),
        text: fields.text({ label: "Texte", multiline: true }),
      }),
    },
    values: {
      label: "Valeurs",
      itemLabel: (p) => p.fields.title.value || "Valeurs",
      schema: fields.object({
        title: title(),
        intro: fields.text({ label: "Introduction", multiline: true }),
        items: fields.array(
          fields.object({
            label: fields.text({ label: "Valeur" }),
            text: fields.text({ label: "Explication (optionnel)", multiline: true }),
          }),
          { label: "Valeurs", itemLabel: (p) => p.fields.label.value },
        ),
        cta: link("Lien « voir plus »"),
      }),
    },
    upcomingEvents: {
      label: "Prochains rendez-vous / annonces",
      itemLabel: (p) => p.fields.title.value || "Prochains rendez-vous",
      schema: fields.object({
        eyebrow,
        title: title("Titre (optionnel)"),
        source: fields.select({
          label: "Quoi ?",
          description: "Pris dans « Rendez-vous et annonces ». La section disparaît d'elle-même s'il n'y a rien à venir.",
          options: [
            { label: "Évènements et annonces", value: "all" },
            { label: "Évènements seulement (marchés, salons…)", value: "events" },
            { label: "Annonces seulement (collections, produits)", value: "announcements" },
          ],
          defaultValue: "all",
        }),
        limit: fields.integer({ label: "Nombre maximum", description: "1 conseillé : le prochain rendez-vous seulement.", defaultValue: 1 }),
      }),
    },
    pastEvents: {
      label: "Derniers rendez-vous (photos des stands)",
      itemLabel: (p) => p.fields.title.value || "Derniers rendez-vous",
      schema: fields.object({
        eyebrow,
        title: title(),
        intro: fields.text({ label: "Introduction", multiline: true }),
        limit: fields.integer({ label: "Nombre maximum", defaultValue: 3 }),
        cta: link("Lien « voir plus »"),
      }),
    },
    customizer: {
      label: "Personnalisation (modèle, taille, tissus, options, paiement)",
      itemLabel: (p) => p.fields.title.value || "Personnalisation",
      schema: fields.object({
        eyebrow,
        title: title(),
        intro: fields.text({ label: "Introduction", multiline: true }),
        note: fields.text({
          label: "Mention sous l'aperçu",
          multiline: true,
          defaultValue:
            "Aperçu non contractuel : chaque pièce est coupée et cousue à la main, le placement des motifs et les teintes varient d'une pièce à l'autre.",
        }),
        orderNote: fields.text({
          label: "Texte au-dessus du bouton de paiement",
          description: "Ex. délai de fabrication, ce qui se passe après la commande.",
          multiline: true,
          defaultValue: "Chaque pièce est coupée et cousue à la commande, rien que pour toi : je te préviens par email dès qu'elle quitte l'atelier.",
        }),
      }),
    },
    cta: {
      label: "Appel à l'action",
      itemLabel: (p) => p.fields.title.value || "Appel à l'action",
      schema: fields.object({
        title: title(),
        text: fields.text({ label: "Texte", multiline: true }),
        cta: link("Bouton principal"),
        secondaryCta: link("Lien secondaire"),
        image: pageImage("Petite image", false, "Optionnelle, affichée seulement dans le format « Petit encart » (ex. une création du site ami)."),
        size: fields.select({
          label: "Format",
          options: [
            { label: "Grand bloc coloré", value: "large" },
            { label: "Petit encart (ex. lien vers un site ami)", value: "compact" },
          ],
          defaultValue: "large",
        }),
      }),
    },
  },
  { label: "Sections de la page" },
);

const detailBlocks = (label: string, description?: string) =>
  fields.array(fields.object({ title: fields.text({ label: "Titre" }), body: markdown("Contenu") }), {
    label,
    description,
    itemLabel: (p) => p.fields.title.value,
  });

// ─── Configuration ───────────────────────────────────────────

export default config({
  storage: repo ? { kind: "github", repo } : { kind: "local" },
  locale: "fr-FR",
  ui: {
    brand: { name: "Sa.Ra Atelier" },
    navigation: {
      Boutique: ["products", "categories", "collections"],
      Pages: ["homepage", "pages"],
      Atelier: ["events"],
      Personnalisation: ["customModels", "fabrics", "embroideryThreads"],
      Réglages: ["settings"],
    },
  },

  collections: {
    products: collection({
      label: "Produits",
      path: "content/products/*",
      slugField: "title",
      format: { contentField: "description" },
      entryLayout: "content",
      columns: ["title"],
      schema: {
        title: fields.slug({
          name: { label: "Nom", validation: { isRequired: true } },
          slug: { label: "Adresse (URL)", description: "Ne plus la modifier une fois le produit en ligne." },
        }),
        published: fields.checkbox({ label: "Visible sur le site", defaultValue: true }),
        featured: fields.checkbox({ label: "Mis en avant sur l'accueil", defaultValue: false }),
        category: fields.relationship({ label: "Catégorie", collection: "categories", validation: { isRequired: true } }),
        collections: fields.multiRelationship({ label: "Collections", collection: "collections" }),
        excerpt: fields.text({ label: "Accroche", description: "Une phrase (cartes produit, Google).", multiline: true }),
        images: fields.array(
          fields.object({
            src: fields.image({ label: "Image", directory: "public/images/products", publicPath: "/images/products/", validation: { isRequired: true } }),
            alt: fields.text({ label: "Description de l'image", description: "Ex. « Sac cabas en lin porté à l'épaule »" }),
          }),
          { label: "Images", description: "La première sert de vignette.", itemLabel: (p) => p.fields.alt.value || "Image", validation: { length: { min: 1 } } },
        ),
        optionName: fields.text({ label: "Nom de l'option", description: "Ex. Format, Taille. Vide si un seul choix." }),
        variants: fields.array(
          fields.object({
            label: fields.text({ label: "Libellé", description: "Ex. A4. Vide si le produit n'a qu'un seul choix." }),
            price: fields.number({ label: "Prix (€)", validation: { isRequired: true, min: 0 } }),
            compareAtPrice: fields.number({ label: "Prix barré (€)", description: "Optionnel, pour une promotion." }),
            available: fields.checkbox({ label: "Disponible", defaultValue: true }),
            shippingNote: fields.text({ label: "Délai d'expédition", description: "Ex. Expédition sous 7 à 10 jours" }),
          }),
          {
            label: "Prix et choix",
            itemLabel: (p) => `${p.fields.label.value || "Choix unique"} — ${p.fields.price.value ?? "?"} €`,
            validation: { length: { min: 1 } },
          },
        ),
        details: detailBlocks("Blocs d'informations", "Laisser vide pour reprendre ceux de la catégorie (caractéristiques, livraison…)."),
        shippingIncluded: fields.checkbox({ label: "Frais de port inclus", description: "Livraison offerte si le panier ne contient que ce type de produit." }),
        publishedAt: fields.date({ label: "Date de mise en ligne", defaultValue: { kind: "today" }, validation: { isRequired: true } }),
        description: fields.mdx({ label: "Description", extension: "md" }),
      },
    }),

    categories: collection({
      label: "Catégories",
      path: "content/categories/*",
      slugField: "title",
      format: { data: "yaml" },
      schema: {
        title: fields.slug({ name: { label: "Nom" } }),
        description: fields.text({ label: "Description", multiline: true }),
        order: fields.integer({ label: "Ordre d'affichage", defaultValue: 10 }),
        image: fields.image({
          label: "Image (médaillon de l'accueil, partage)",
          description: "Optionnelle : sinon, la vignette du produit le plus récent de la catégorie.",
          directory: "public/images/categories",
          publicPath: "/images/categories/",
        }),
        details: detailBlocks("Blocs d'informations par défaut", "Affichés sur chaque produit de la catégorie (sauf s'il a les siens)."),
      },
    }),

    collections: collection({
      label: "Collections",
      path: "content/collections/*",
      slugField: "title",
      format: { data: "yaml" },
      schema: {
        title: fields.slug({ name: { label: "Nom" } }),
        description: fields.text({ label: "Description", multiline: true }),
      },
    }),

    events: collection({
      label: "Rendez-vous et annonces",
      path: "content/events/*",
      slugField: "title",
      format: { data: "yaml" },
      columns: ["title", "startDate"],
      schema: {
        title: fields.slug({
          name: { label: "Nom", description: "Ex. Marché de Noël des créateurs, Collection printemps", validation: { isRequired: true } },
        }),
        published: fields.checkbox({ label: "Visible sur le site", defaultValue: true }),
        kind: fields.select({
          label: "Type",
          options: [
            { label: "Évènement (marché, salon, atelier…)", value: "event" },
            { label: "Nouvelle collection", value: "collection" },
            { label: "Nouveau produit", value: "product" },
          ],
          defaultValue: "event",
        }),
        label: fields.text({
          label: "Petit intitulé",
          description: "Au-dessus du nom. Vide : « Rendez-vous », « Nouvelle collection » ou « Nouveauté » selon le type.",
        }),
        startDate: fields.date({
          label: "Date",
          description: "Jour de l'évènement ou de la sortie. Vide si pas encore connue : affiché « Bientôt ».",
        }),
        endDate: fields.date({ label: "Date de fin", description: "Seulement si l'évènement dure plusieurs jours." }),
        hours: fields.text({ label: "Horaires", description: "Ex. de 10 h à 18 h" }),
        place: fields.text({ label: "Lieu", description: "Ex. Halle aux grains" }),
        city: fields.text({ label: "Ville ou adresse", description: "Ex. Lyon 2e" }),
        text: fields.text({ label: "Texte", multiline: true }),
        image: fields.object(
          {
            src: fields.image({ label: "Image", directory: "public/images/events", publicPath: "/images/events/" }),
            alt: fields.text({ label: "Description de l'image", description: "Ce que montre la photo (affiche, aperçu du produit…)." }),
          },
          { label: "Image d'annonce", description: "Affiche, aperçu de la collection… Optionnelle pour un évènement (sinon, 1re photo du stand)." },
        ),
        photos: fields.array(
          fields.object({
            src: fields.image({ label: "Photo", directory: "public/images/events", publicPath: "/images/events/", validation: { isRequired: true } }),
            alt: fields.text({ label: "Description de la photo", description: "Ex. « Stand de sacs fleuris sous un barnum blanc »" }),
          }),
          {
            label: "Photos du stand",
            description: "À ajouter après l'évènement : affichées dans la section « Derniers rendez-vous » (6 max).",
            itemLabel: (p) => p.fields.alt.value || "Photo",
            validation: { length: { max: 6 } },
          },
        ),
        cta: link("Bouton (ex. page de l'évènement, collection, produit)"),
      },
    }),

    customModels: collection({
      label: "Modèles personnalisables",
      path: "content/personnalisation/modeles/*",
      slugField: "title",
      format: { data: "yaml" },
      columns: ["title", "order"],
      schema: {
        title: fields.slug({ name: { label: "Nom", description: "Ex. Couverture, Pochette", validation: { isRequired: true } } }),
        published: fields.checkbox({ label: "Proposé sur le site", defaultValue: true }),
        order: fields.integer({ label: "Ordre d'affichage", defaultValue: 10 }),
        description: fields.text({ label: "Description courte", multiline: true }),
        shape: fields.select({
          label: "Silhouette de l'aperçu",
          description: "Forme dessinée dans l'aperçu de la page Personnalisation.",
          options: [
            { label: "Couverture (vue de face, dos du livre à gauche)", value: "cover" },
            { label: "Pochette (à l'horizontale, ouverte sur le grand côté, livre glissé couché)", value: "pouch" },
          ],
          defaultValue: "cover",
        }),
        image: fields.object(
          {
            src: fields.image({
              label: "Photo",
              directory: "public/images/personnalisation/modeles",
              publicPath: "/images/personnalisation/modeles/",
              validation: { isRequired: true },
            }),
            alt: fields.text({ label: "Description de la photo" }),
          },
          { label: "Photo du modèle", description: "Une pièce déjà cousue, bien de face." },
        ),
        sizes: fields.array(
          fields.object({
            label: fields.text({ label: "Taille", description: "Ex. S, M, L", validation: { length: { min: 1, max: 20 } } }),
            guide: fields.text({ label: "Guide", description: "À quoi elle correspond. Ex. Livre de poche, petit carnet (A6)" }),
            maxHeight: fields.number({ label: "Hauteur maximale du livre (cm)", description: "Optionnel : au-delà, le site conseille la taille suivante.", validation: { min: 0 } }),
            maxWidth: fields.number({ label: "Largeur maximale du livre (cm)", validation: { min: 0 } }),
            maxThickness: fields.number({ label: "Épaisseur maximale du livre (cm)", validation: { min: 0 } }),
            price: fields.number({ label: "Prix (€)", validation: { isRequired: true, min: 0 } }),
          }),
          {
            label: "Tailles",
            description: "De la plus petite à la plus grande.",
            itemLabel: (p) => `${p.fields.label.value || "Taille"}${p.fields.price.value != null ? ` — ${p.fields.price.value} €` : ""}`,
            validation: { length: { min: 1 } },
          },
        ),
        ruffleExtra: fields.number({ label: "Supplément bordure froufrou (€)", defaultValue: 0, validation: { isRequired: true, min: 0 } }),
        embroideryExtra: fields.number({ label: "Supplément broderie (€)", defaultValue: 0, validation: { isRequired: true, min: 0 } }),
        embroideryMaxLength: fields.integer({ label: "Broderie : nombre de caractères maximum", defaultValue: 20, validation: { isRequired: true, min: 1, max: 60 } }),
      },
    }),

    fabrics: collection({
      label: "Tissus",
      path: "content/personnalisation/tissus/*",
      slugField: "title",
      format: { data: "yaml" },
      columns: ["title", "order"],
      schema: {
        title: fields.slug({ name: { label: "Nom", description: "Ex. Vichy cerises, Toile de Jouy bleue", validation: { isRequired: true } } }),
        available: fields.checkbox({ label: "En stock (proposé sur le site)", defaultValue: true }),
        order: fields.integer({ label: "Ordre d'affichage", defaultValue: 10 }),
        description: fields.text({ label: "Description courte", description: "Ex. coton, motif, couleur dominante" }),
        image: fields.object(
          {
            src: fields.image({
              label: "Photo",
              directory: "public/images/personnalisation/tissus",
              publicPath: "/images/personnalisation/tissus/",
              validation: { isRequired: true },
            }),
            alt: fields.text({ label: "Description de la photo" }),
          },
          { label: "Échantillon", description: "Photo carrée du tissu à plat, sans pli, bien éclairée : montrée pour choisir le tissu." },
        ),
        look: fields.object(
          {
            background: colorField("Couleur du fond", "#f3ece0"),
            ground: fields.select({
              label: "Fond à motif",
              description: "Dessiné sur la couleur du fond, sous le motif principal (ex. vichy sous des cerises).",
              options: FABRIC_GROUNDS.map((m) => ({ ...m })),
              defaultValue: "plain",
            }),
            groundColor: fields.text({
              label: "Couleur du fond à motif",
              description: "Si un fond à motif est choisi. Ex. #f2a2b4",
              validation: { pattern: { regex: /^(#[0-9a-fA-F]{6})?$/, message: "Un code du type #f2a2b4, ou vide" } },
            }),
            motif: fields.select({ label: "Motif principal", options: FABRIC_MOTIFS.map((m) => ({ ...m })), defaultValue: "plain" }),
            color: colorField("Couleur du motif", "#8a2c4a"),
            accent: fields.text({
              label: "2e couleur du motif (optionnel)",
              description: "Cœur des fleurs, feuilles, queues des fruits, 2e rayure… Ex. #5a7a4a",
              validation: { pattern: { regex: /^(#[0-9a-fA-F]{6})?$/, message: "Un code du type #5a7a4a, ou vide" } },
            }),
          },
          {
            label: "Rendu dans l'aperçu dessiné",
            description:
              "L'aperçu de la page Personnalisation dessine le tissu de façon schématique, en couches : couleur du fond, fond à motif éventuel, puis motif principal. Choisir les plus proches et leurs couleurs.",
          },
        ),
      },
    }),

    embroideryThreads: collection({
      label: "Fils à broder",
      path: "content/personnalisation/fils/*",
      slugField: "title",
      format: { data: "yaml" },
      columns: ["title", "order"],
      schema: {
        title: fields.slug({ name: { label: "Nom de la couleur", description: "Ex. Bordeaux, Rose thé", validation: { isRequired: true } } }),
        available: fields.checkbox({ label: "En stock (proposé sur le site)", defaultValue: true }),
        order: fields.integer({ label: "Ordre d'affichage", defaultValue: 10 }),
        color: fields.text({
          label: "Couleur",
          description: "Code hexadécimal de la couleur du fil, pour la pastille affichée sur le site. Ex. #7b2338",
          validation: { isRequired: true, pattern: { regex: /^#[0-9a-fA-F]{6}$/, message: "Un code du type #7b2338" } },
        }),
      },
    }),

    pages: collection({
      label: "Pages",
      path: "content/pages/*",
      slugField: "title",
      format: { data: "yaml" },
      schema: {
        title: fields.slug({ name: { label: "Titre" }, slug: { label: "Adresse (URL)" } }),
        description: fields.text({ label: "Description pour Google", multiline: true, validation: { length: { max: 170 } } }),
        sections,
      },
    }),
  },

  singletons: {
    homepage: singleton({
      label: "Accueil",
      path: "content/homepage",
      format: { data: "yaml" },
      schema: {
        title: fields.text({ label: "Titre de l'onglet" }),
        description: fields.text({ label: "Description pour Google", multiline: true, validation: { length: { max: 170 } } }),
        sections,
      },
    }),
    settings: singleton({
      label: "Réglages",
      path: "content/settings",
      format: { data: "yaml" },
      schema: {
        name: fields.text({ label: "Nom de la boutique" }),
        announcement: fields.text({ label: "Message du bandeau supérieur" }),
        description: fields.text({ label: "Description (pied de page, Google)", multiline: true }),
        contactEmail: fields.text({ label: "Email de contact" }),
        socials: fields.array(fields.object({ label: fields.text({ label: "Nom" }), href: fields.url({ label: "Lien" }) }), {
          label: "Réseaux sociaux",
          itemLabel: (p) => p.fields.label.value,
        }),
        mainNav: fields.array(fields.object({ label: fields.text({ label: "Texte" }), href: fields.text({ label: "Lien" }) }), {
          label: "Menu principal",
          itemLabel: (p) => p.fields.label.value,
        }),
        footerNav: fields.array(fields.object({ label: fields.text({ label: "Texte" }), href: fields.text({ label: "Lien" }) }), {
          label: "Liens du pied de page",
          itemLabel: (p) => p.fields.label.value,
        }),
        orderEmail: fields.object(
          {
            intro: fields.text({
              label: "Message de remerciement",
              multiline: true,
              description: "Sous « Merci Prénom ! ». Laisser une ligne vide entre deux paragraphes.",
            }),
            nextSteps: fields.text({ label: "Encadré « Et maintenant ? »", multiline: true }),
            signOff: fields.text({ label: "Formule de fin", description: "Ex. « Avec tout mon cœur, »" }),
            signature: fields.text({ label: "Signature", description: "Ex. un prénom" }),
          },
          { label: "Email de confirmation de commande" },
        ),
        shippingRates: fields.array(
          fields.object({
            label: fields.text({ label: "Nom", description: "Ex. Lettre suivie, Colissimo" }),
            price: fields.number({ label: "Prix (€)", validation: { isRequired: true, min: 0 } }),
            freeAbove: fields.number({ label: "Offert à partir de (€)", description: "Optionnel" }),
            minDays: fields.integer({ label: "Délai min (jours ouvrés)" }),
            maxDays: fields.integer({ label: "Délai max (jours ouvrés)" }),
          }),
          { label: "Tarifs de livraison (5 max)", itemLabel: (p) => `${p.fields.label.value} — ${p.fields.price.value ?? "?"} €`, validation: { length: { min: 1, max: 5 } } },
        ),
      },
    }),
  },
});
