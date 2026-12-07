import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/types";
import { priceFrom } from "@/lib/catalog";
import { formatPrice } from "@/lib/commerce/money";

type HeadingLevel = "h2" | "h3";

/**
 * Carte produit : tout le bloc est un seul lien (un seul arrêt au clavier).
 * L'image est décorative (alt="") car le titre est déjà dans le lien.
 */
/** `eager` : image chargée tout de suite (cartes visibles dès l'arrivée sur la page). */
export function ProductCard({ product, headingLevel: Heading = "h3", eager }: { product: Product; headingLevel?: HeadingLevel; eager?: boolean }) {
  const from = priceFrom(product);
  const soldOut = from == null;
  return (
    <Link href={siteConfig.routes.product(product.slug)} className="group arch border-heading/45 flex h-full flex-col border p-2 sm:p-3">
      <div className="bg-surface relative aspect-product overflow-hidden">
        <Image
          src={product.images[0].src}
          alt=""
          fill
          loading={eager ? "eager" : undefined}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
        {soldOut && <span className="bg-background absolute top-3 left-3 rounded-full px-3 py-1 text-xs">Indisponible</span>}
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-1 pt-3 pb-1">
        <Heading className="font-serif text-sm leading-snug font-medium tracking-[0.12em] uppercase link-line group-hover:underline sm:text-base">
          {product.title}
        </Heading>
        {!soldOut && (
          <p className="text-muted font-serif text-base italic">
            {product.variants.length > 1 ? "À partir de " : ""}
            {formatPrice(from)}
          </p>
        )}
      </div>
    </Link>
  );
}

/**
 * `aboveFold` : la grille est en haut de page (listes de produits) → la première
 * rangée se charge sans attendre. Sinon (produits liés, sections), chargement différé.
 */
export function ProductGrid({ products, headingLevel, aboveFold }: { products: Product[]; headingLevel?: HeadingLevel; aboveFold?: boolean }) {
  if (!products.length) return <p className="text-muted">Aucune création pour le moment.</p>;
  return (
    <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} headingLevel={headingLevel} eager={aboveFold && i < 4} />
        </li>
      ))}
    </ul>
  );
}
