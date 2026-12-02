import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/product/add-to-cart";
import { ProductGrid } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MarkdownText } from "@/components/ui/markdown";
import { siteConfig } from "@/config/site";
import { getCategory, getCollection, getProduct, getProducts, getProductsInCollection, getSettings } from "@/lib/catalog";
import { pageMetadata, productDescription } from "@/lib/seo";
import type { Product } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = async () => (await getProducts()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const [product, settings] = await Promise.all([getProduct((await params).slug), getSettings()]);
  if (!product) return {};
  return pageMetadata({
    siteName: settings.name,
    title: product.title,
    description: productDescription(product),
    path: siteConfig.routes.product(product.slug),
    image: product.images[0],
  });
}

/** Données structurées Google (résultats enrichis produit). */
function ProductJsonLd({ product }: { product: Product }) {
  const prices = product.variants.map((v) => v.price);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: productDescription(product),
    image: product.images.map((i) => encodeURI(`${siteConfig.url}${i.src}`)),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: siteConfig.currency.toUpperCase(),
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      availability: product.variants.some((v) => v.available) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />;
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const [category, collection, inCollection, all] = await Promise.all([
    getCategory(product.category),
    product.collections[0] ? getCollection(product.collections[0]) : undefined,
    product.collections[0] ? getProductsInCollection(product.collections[0]) : [],
    getProducts(),
  ]);
  // Même collection, puis même catégorie, puis les plus récents
  const others = (list: Product[]) => list.filter((p) => p.slug !== product.slug);
  const related = [...new Set([...others(inCollection), ...others(all.filter((p) => p.category === product.category)), ...others(all)])].slice(0, 4);

  return (
    <>
      <article className="container-site py-6 md:py-10">
        <Breadcrumb
          items={[
            { label: "Accueil", href: "/" },
            category ? { label: category.title, href: siteConfig.routes.category(category.slug) } : { label: "Ma boutique", href: siteConfig.routes.shop },
            ...(collection ? [{ label: collection.title, href: siteConfig.routes.collection(collection.slug) }] : []),
            { label: product.title },
          ]}
        />
        <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-10 lg:gap-16">
          <div className="md:sticky md:top-[calc(var(--header-height)+1.5rem)] md:self-start">
            <ProductGallery images={product.images} />
          </div>
          <div className="space-y-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl">{product.title}</h1>
            <AddToCart
              slug={product.slug}
              title={product.title}
              imageSrc={product.images[0]?.src ?? ""}
              optionName={product.optionName}
              variants={product.variants}
            />
            <div className="border-border space-y-6 border-t pt-8">
              <h2 className="sr-only">Description</h2>
              <MarkdownText>{product.description}</MarkdownText>
              {product.details?.length ? (
                <div className="border-border divide-border divide-y border-y">
                  {product.details.map((d) => (
                    // <details> natif : accessible au clavier et aux lecteurs d'écran sans JS
                    <details key={d.title} className="group py-1">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
                        {d.title}
                        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform group-open:rotate-45">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </summary>
                      <MarkdownText className="pb-4 text-sm">{d.body}</MarkdownText>
                    </details>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <ProductJsonLd product={product} />
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-site py-12 md:py-16">
          <h2 id="related-title" className="mb-8 text-3xl sm:text-4xl">
            Vous aimerez aussi
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
