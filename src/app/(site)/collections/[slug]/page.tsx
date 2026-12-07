import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/product-card";
import { ShopNav } from "@/components/product/shop-nav";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { siteConfig } from "@/config/site";
import { getCategories, getCategory, getCollection, getCollections, getProductsInCategory, getProductsInCollection, getSettings } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = async () => (await getCollections()).map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [collection, products, settings] = await Promise.all([getCollection(slug), getProductsInCollection(slug), getSettings()]);
  if (!collection) return {};
  // Pas de description saisie : on en compose une à partir des produits
  const description =
    collection.description ||
    `Collection « ${collection.title} » : ${products.length} création${products.length > 1 ? "s" : ""} ${settings.name}, dont ${products
      .slice(0, 3)
      .map((p) => p.title)
      .join(", ")}.`;
  return pageMetadata({ siteName: settings.name, title: collection.title, description, path: siteConfig.routes.collection(slug), image: products[0]?.images[0] });
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [collection, products, categories, allCollections] = await Promise.all([getCollection(slug), getProductsInCollection(slug), getCategories(), getCollections()]);
  if (!collection) notFound();
  // Catégorie parente = celle de la majorité de ses produits
  const categorySlug = products[0]?.category;
  const category = categorySlug ? await getCategory(categorySlug) : undefined;
  const siblings = category ? await getProductsInCategory(category.slug) : [];
  const collections = allCollections.filter((c) => siblings.some((p) => p.collections.includes(c.slug)));

  return (
    <div className="container-site py-8 md:py-12">
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          ...(category ? [{ label: category.title, href: siteConfig.routes.category(category.slug) }] : [{ label: "Ma boutique", href: siteConfig.routes.shop }]),
          { label: collection.title },
        ]}
      />
      <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl">{collection.title}</h1>
      {collection.description && <p className="text-muted mt-4 max-w-2xl">{collection.description}</p>}
      <ShopNav categories={categories} currentCategory={category?.slug} collections={collections} currentCollection={slug} />
      <ProductGrid products={products} headingLevel="h2" aboveFold />
    </div>
  );
}
