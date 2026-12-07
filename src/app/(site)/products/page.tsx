import type { Metadata } from "next";
import { ProductGrid } from "@/components/product/product-card";
import { ShopNav } from "@/components/product/shop-nav";
import { getCategories, getProducts, getSettings } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return pageMetadata({
    siteName: settings.name,
    title: "Ma boutique",
    description: `Toutes les créations ${settings.name}. ${settings.description}`,
    path: "/products",
  });
}

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <div className="container-site py-10 md:py-14">
      <h1 className="text-4xl sm:text-5xl lg:text-6xl">Ma boutique</h1>
      <p className="text-muted mt-3">
        {products.length} création{products.length > 1 ? "s" : ""}
      </p>
      <ShopNav categories={categories} />
      <ProductGrid products={products} headingLevel="h2" aboveFold />
    </div>
  );
}
