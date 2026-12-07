/**
 * Configuration "technique" de la boutique : devise, locale, pays livrés,
 * routes… Le contenu éditorial (produits, pages, menus, livraison) est dans
 * content/ (admin /keystatic).
 *
 * 👉 Pour dupliquer la boutique : voir docs/DUPLICATION.md.
 */

/**
 * URL publique du site, utilisée pour les liens absolus (emails, images
 * envoyées à Stripe, partage, sitemap). Par ordre de priorité :
 *  1. NEXT_PUBLIC_SITE_URL (à définir pour la production, ex. https://www.mondomaine.fr)
 *  2. sur une preview Vercel : l'adresse stable de la branche
 *     (…-git-<branche>-….vercel.app), et non celle du déploiement, qui change à chaque push
 *  3. le domaine de production Vercel, sinon localhost
 */
function resolveSiteUrl() {
  const env = process.env;
  const vercelHost =
    env.VERCEL_ENV === "preview" && env.VERCEL_BRANCH_URL ? env.VERCEL_BRANCH_URL : env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
  return url.trim().replace(/\/+$/, ""); // jamais de slash final (évite les « //images »)
}

export const siteConfig = {
  url: resolveSiteUrl(),
  locale: "fr-FR",
  /** Fuseau de la boutique : décide si un rendez-vous est passé ou à venir. */
  timeZone: "Europe/Paris",
  /** Langue HTML + langue de la page Stripe Checkout. */
  lang: "fr" as const,
  currency: "eur" as const,

  commerce: {
    /** Pays autorisés pour la livraison (codes ISO 3166-1 alpha-2). */
    shippingCountries: ["FR", "BE", "CH", "LU", "MC"] as const,
    /** Quantité max par ligne de panier. */
    maxQuantityPerLine: 10,
    /**
     * Mention affichée sous les prix. Micro-entreprise : TVA non applicable.
     * Mettre `null` pour ne rien afficher.
     */
    taxNotice: "TVA non applicable, art. 293 B du CGI",
    /** Collecter le téléphone au checkout (utile pour certains transporteurs). */
    collectPhone: false,
  },

  /**
   * Personnalisation : mise en scène demandée au modèle d'image quand l'atelier
   * génère les aperçus manquants (`pnpm apercus`, scripts/generate-previews.mts).
   * En anglais : les modèles d'image le suivent mieux.
   */
  customization: {
    aiPreviewStyle:
      "Soft natural daylight, the object styled on a light wooden table with a few fresh flowers softly blurred behind, warm cream tones, realistic product photography from a small sewing workshop.",
  },

  /**
   * Couleurs des emails de commande. Les messageries ne lisent pas le CSS du
   * site : reprendre ici les valeurs de src/app/theme.css (couleurs opaques).
   */
  emailColors: {
    background: "#faf3ea",
    surface: "#fffaf4",
    foreground: "#33262b",
    muted: "#65595b",
    border: "#e0d8d1",
  },

  routes: {
    shop: "/products",
    product: (slug: string) => `/products/${slug}`,
    category: (slug: string) => `/categories/${slug}`,
    collection: (slug: string) => `/collections/${slug}`,
    page: (slug: string) => `/${slug}`,
    cart: "/panier",
    checkoutSuccess: "/commande/confirmation",
  },
} as const;

export type SiteConfig = typeof siteConfig;
