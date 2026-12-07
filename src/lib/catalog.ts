import "server-only";
import { getContent } from "./content";

/**
 * Accès au contenu pour les pages et l'API. Tout est lu au build (pages
 * statiques) ; seuls /api/checkout (prix) et /api/custom-request
 * (formats et tissus proposés) le relisent à l'exécution.
 */

export const getSettings = async () => (await getContent()).settings;
export const getProducts = async () => (await getContent()).products;
export const getProduct = async (slug: string) => (await getContent()).products.find((p) => p.slug === slug);

export const getCategories = async () => {
  const { categories, products } = await getContent();
  return categories.filter((c) => products.some((p) => p.category === c.slug));
};
export const getCategory = async (slug: string) => (await getContent()).categories.find((c) => c.slug === slug);
export const getProductsInCategory = async (slug: string) => (await getContent()).products.filter((p) => p.category === slug);

export const getCollection = async (slug: string) => (await getContent()).collections.find((c) => c.slug === slug);
export const getCollections = async () => {
  const { collections, products } = await getContent();
  return collections.filter((c) => products.some((p) => p.collections.includes(c.slug)));
};
export const getProductsInCollection = async (slug: string) => (await getContent()).products.filter((p) => p.collections.includes(slug));

/** Formats proposés, tissus en stock et aperçus validés (personnalisation). */
export const getCustomization = async () => (await getContent()).customization;

export const getHomePage = async () => (await getContent()).home;
export const getPage = async (slug: string) => (await getContent()).pages.find((p) => p.slug === slug);
export const getPageSlugs = async () => (await getContent()).pages.map((p) => p.slug);

/** Prix le plus bas parmi les déclinaisons disponibles. */
export const priceFrom = (p: { variants: { price: number; available: boolean }[] }) => {
  const prices = p.variants.filter((v) => v.available).map((v) => v.price);
  return prices.length ? Math.min(...prices) : null;
};

/** Recherche d'une déclinaison (utilisé au checkout). */
export async function findVariant(productSlug: string, variantId: string) {
  const product = await getProduct(productSlug);
  const variant = product?.variants.find((v) => v.id === variantId);
  return product && variant ? { product, variant } : null;
}
