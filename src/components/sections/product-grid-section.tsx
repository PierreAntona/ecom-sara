import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { ProductGridSection as GridData } from "@/lib/types";
import { CarouselItem, ProductCarousel } from "../product/product-carousel";
import { ProductCard, ProductGrid } from "../product/product-card";
import { MarkdownText } from "../ui/markdown";
import { Cta, Eyebrow, type HeadingTag, SectionTitle } from "./shared";

export function ProductGridSection({ section, as, id }: { section: GridData; as: HeadingTag; id: string }) {
  const products = section.products;
  const cardHeading = as === "h1" ? "h2" : "h3";

  // Mosaïque : texte à gauche, 4 illustrations en quinconce à droite
  if (section.layout === "mosaic") {
    const four = products.slice(0, 4);
    return (
      <section aria-labelledby={id} className="container-site grid items-center gap-10 py-12 md:grid-cols-12 md:gap-12 md:py-20">
        <div className="reveal space-y-5 md:col-span-5">
          <Eyebrow>{section.eyebrow}</Eyebrow>
          <SectionTitle as={as} id={id} className="text-3xl sm:text-4xl lg:text-5xl">
            {section.title}
          </SectionTitle>
          {section.body && <MarkdownText>{section.body}</MarkdownText>}
          {section.cta && (
            <div className="pt-2">
              <Cta link={section.cta} variant="outline" />
            </div>
          )}
        </div>
        <ul role="list" className="grid grid-cols-2 gap-3 sm:gap-4 md:col-span-7 md:pb-12">
          {four.map((p, i) => (
            <li key={p.slug} className={i % 2 ? "translate-y-8 md:translate-y-12" : ""}>
              <Link href={siteConfig.routes.product(p.slug)} className="group rounded-card block">
                <div className="rounded-card bg-surface relative aspect-product overflow-hidden">
                  <Image
                    src={p.images[0].src}
                    alt={p.title}
                    fill
                    sizes="(min-width: 768px) 28vw, 50vw"
                    className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section aria-labelledby={id} className="container-site py-10 md:py-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
        <div>
          <Eyebrow className="mb-3">{section.eyebrow}</Eyebrow>
          <SectionTitle as={as} id={id} className="text-3xl sm:text-4xl lg:text-5xl">
            {section.title}
          </SectionTitle>
        </div>
        <Cta link={section.cta} variant="link" />
      </div>
      {section.layout === "carousel" ? (
        <ProductCarousel label={section.title.replace(/\*/g, "")}>
          {products.map((p) => (
            <CarouselItem key={p.slug}>
              <ProductCard product={p} headingLevel={cardHeading} />
            </CarouselItem>
          ))}
        </ProductCarousel>
      ) : (
        <ProductGrid products={products} headingLevel={cardHeading} />
      )}
    </section>
  );
}
