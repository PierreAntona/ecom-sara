import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getCategories, getCollections, getPageSlugs, getProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const r = siteConfig.routes;
  const [pages, products, categories, collections] = await Promise.all([getPageSlugs(), getProducts(), getCategories(), getCollections()]);
  const paths = ["/", r.shop, ...pages.map(r.page), ...categories.map((c) => r.category(c.slug)), ...collections.map((c) => r.collection(c.slug)), ...products.map((p) => r.product(p.slug))];
  return paths.map((path) => ({ url: `${siteConfig.url}${path}` }));
}
