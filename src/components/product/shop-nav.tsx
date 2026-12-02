import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Category, Collection } from "@/lib/types";

const chip = (active: boolean) =>
  `flex min-h-11 items-center rounded-full border px-4 transition-colors ${
    active ? "bg-accent text-accent-foreground border-accent" : "border-control-border hover:border-accent"
  }`;

/**
 * Navigation de la boutique : catégories (niveau 1) puis, dans une catégorie,
 * ses collections (niveau 2). Liens simples avec aria-current.
 * Défilement horizontal sur mobile plutôt que 4 lignes de pastilles.
 */
export function ShopNav({
  categories,
  currentCategory,
  collections = [],
  currentCollection,
}: {
  categories: Category[];
  currentCategory?: string;
  collections?: Collection[];
  currentCollection?: string;
}) {
  const r = siteConfig.routes;
  return (
    <div className="mt-6 mb-10 space-y-3">
      <nav aria-label="Catégories">
        <ul role="list" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 text-sm md:mx-0 md:flex-wrap md:px-0">
          <li className="shrink-0">
            <Link href={r.shop} aria-current={!currentCategory ? "page" : undefined} className={chip(!currentCategory)}>
              Tout
            </Link>
          </li>
          {categories.map((c) => {
            const active = c.slug === currentCategory && !currentCollection;
            return (
              <li key={c.slug} className="shrink-0">
                <Link href={r.category(c.slug)} aria-current={active ? "page" : undefined} className={chip(c.slug === currentCategory)}>
                  {c.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {collections.length > 1 && (
        <nav aria-label="Collections">
          <ul role="list" className="-mx-4 flex gap-x-5 overflow-x-auto px-4 text-sm md:mx-0 md:flex-wrap md:px-0">
            {collections.map((c) => {
              const active = c.slug === currentCollection;
              return (
                <li key={c.slug} className="shrink-0">
                  <Link
                    href={r.collection(c.slug)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center underline-offset-8 hover:underline ${active ? "underline decoration-2" : "text-muted"}`}
                  >
                    {c.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
