import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/product-card";
import { ShopNav } from "@/components/product/shop-nav";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { siteConfig } from "@/config/site";
import { getCategories, getCategory, getCollections, getProductsInCategory, getSettings } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = async () => (await getCategories()).map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const [category, settings] = await Promise.all([getCategory((await params).slug), getSettings()]);
  if (!category) return {};
  return pageMetadata({ siteName: settings.name, title: category.title, description: category.description, path: siteConfig.routes.category(category.slug), image: category.cover });
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const [category, categories, products, allCollections] = await Promise.all([getCategory(slug), getCategories(), getProductsInCategory(slug), getCollections()]);
  if (!category) notFound();
  const collections = allCollections.filter((c) => products.some((p) => p.collections.includes(c.slug)));

  return (
    <div className="container-site py-8 md:py-12">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Ma boutique", href: siteConfig.routes.shop }, { label: category.title }]} />
      <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl">{category.title}</h1>
      {category.description && <p className="text-muted mt-4 max-w-2xl text-lg">{category.description}</p>}
      <ShopNav categories={categories} currentCategory={slug} collections={collections} />
      <ProductGrid products={products} headingLevel="h2" aboveFold />
    </div>
  );
}
