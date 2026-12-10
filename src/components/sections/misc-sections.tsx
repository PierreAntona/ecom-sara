import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type {
  CategoriesSection as CategoriesData,
  CtaSection as CtaData,
  ManifestoSection as ManifestoData,
  OffersSection as OffersData,
  QuoteSection as QuoteData,
  StatementSection as StatementData,
  ValueItem,
  ValuesSection as ValuesData,
} from "@/lib/types";
import { buttonClass } from "../ui/button";
import { SmartLink } from "../ui/smart-link";
import { Cta, Eyebrow, type HeadingTag, SectionTitle, toRoman, withEmphasis } from "./shared";

// ─── Citation / verset ───────────────────────────────────────

export function QuoteSection({ section }: { section: QuoteData }) {
  const quote = (
    <figure className="reveal mx-auto max-w-4xl text-center">
      <span aria-hidden className="text-accent/30 block font-serif text-8xl leading-[0.5]">
        “
      </span>
      <blockquote className="mt-4 font-serif text-3xl leading-tight italic sm:text-4xl md:text-5xl">
        <p>{section.quote}</p>
      </blockquote>
      {section.cite && (
        <figcaption className="mt-6 text-sm font-medium tracking-[0.15em] uppercase">{section.cite}</figcaption>
      )}
    </figure>
  );
  if (section.variant === "band") {
    return <section className="bg-secondary/60 my-8 px-4 py-16 md:my-12 md:py-24">{quote}</section>;
  }
  return (
    <section className="container-site py-12 md:py-16">
      <div className="bg-highlight/40 rounded-card px-6 py-12 md:px-12">{quote}</div>
    </section>
  );
}

// ─── En-tête de section centré, réutilisé ────────────────────

export function CenteredHeader({ eyebrow, title, intro, as }: { eyebrow?: string; title: string; intro?: string; as: HeadingTag }) {
  return (
    <div className="reveal mx-auto mb-10 max-w-2xl text-center md:mb-16">
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
      <SectionTitle as={as} className="text-3xl sm:text-4xl lg:text-5xl">
        {title}
      </SectionTitle>
      {intro && <p className="text-muted mt-5 text-lg">{intro}</p>}
    </div>
  );
}

// ─── Offres : diptyque d'arches (comme deux vitraux) ─────────

export function OffersSection({ section, as }: { section: OffersData; as: HeadingTag }) {
  return (
    <section className="bg-highlight/25 py-16 md:py-24">
      <div className="container-site">
        <CenteredHeader eyebrow={section.eyebrow} title={section.title} intro={section.intro} as={as} />
        <ol role="list" className={`mx-auto grid max-w-5xl gap-14 md:gap-10 ${section.items.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:gap-20"}`}>
          {section.items.map((item, i) => (
            // Quinconce : le 2e vitrail est décalé vers le bas
            <li key={item.title} className={`reveal flex flex-col items-center text-center ${i % 2 ? "md:mt-24" : ""}`}>
              <div className="relative w-[85%] max-w-sm md:w-full">
                <div aria-hidden className="arch border-accent/30 absolute -inset-3 border" />
                <div className="arch relative aspect-[4/5]">
                  <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 768px) 30vw, 90vw" className="object-cover" />
                </div>
                {/* Numéro en chiffres romains, posé à cheval sur l'arche */}
                <span
                  aria-hidden
                  className="bg-background text-accent border-accent/30 absolute -bottom-6 left-1/2 grid size-12 -translate-x-1/2 place-items-center rounded-full border font-serif text-xl italic"
                >
                  {toRoman(i + 1)}
                </span>
              </div>
              <h3 className="mt-12 text-3xl md:text-4xl">{withEmphasis(item.title)}</h3>
              <p className="text-muted mt-3 max-w-sm text-lg">{item.text}</p>
              {item.cta && (
                <SmartLink href={item.cta.href} className={buttonClass("link", "mt-5")}>
                  {item.cta.label}
                </SmartLink>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ─── Valeurs ─────────────────────────────────────────────────

function ValueList({ items, columns }: { items: ValueItem[]; columns?: boolean }) {
  return (
    <ul role="list" className={columns ? "grid gap-8 sm:grid-cols-3" : "divide-border divide-y"}>
      {items.map((item, i) => (
        <li key={item.label} className={columns ? "reveal flex flex-col items-center gap-4 text-center" : "flex items-center gap-5 py-5 first:pt-0 last:pb-0"}>
          {/* Numéro en chiffres romains dans une petite étiquette */}
          <span
            aria-hidden
            className={`arch bg-background border-heading/35 text-heading grid shrink-0 place-items-center border font-serif italic ${columns ? "h-24 w-20 text-4xl" : "h-16 w-13 text-2xl"}`}
          >
            {toRoman(i + 1)}
          </span>
          <div>
            <p className={`font-serif leading-tight ${columns ? "text-3xl" : "text-2xl md:text-3xl"}`}>{item.label}</p>
            {item.text && <p className="text-muted mt-1">{item.text}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ValuesSection({ section, as }: { section: ValuesData; as: HeadingTag }) {
  return (
    // Bandeau teinté : rompt la suite de sections sur fond crème
    <section className="bg-highlight/30 py-14 md:py-20">
      <div className="container-site">
        <CenteredHeader title={section.title} intro={section.intro} as={as} />
        <ValueList items={section.items} columns />
        {section.cta && (
          <div className="mt-10 text-center md:mt-14">
            <Cta link={section.cta} variant="link" />
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Manifeste : une lettre signée + les valeurs ─────────────

export function ManifestoSection({ section, as }: { section: ManifestoData; as: HeadingTag }) {
  return (
    <section className="container-site grid items-center gap-12 py-16 md:grid-cols-12 md:gap-10 md:py-24">
      {/* La lettre */}
      <div className="reveal relative md:col-span-7">
        <div className="bg-surface border-border relative -rotate-1 rounded-sm border px-6 py-10 shadow-[0_20px_50px_-30px_rgb(16_57_64/0.45)] sm:px-10 md:px-14 md:py-14">
          <Eyebrow className="mb-6">{section.eyebrow}</Eyebrow>
          <SectionTitle as={as} className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
            {section.statement}
          </SectionTitle>
          {section.text && <p className="text-muted mt-6 max-w-lg text-lg md:text-xl">{section.text}</p>}
          {section.signature && (
            <p className="mt-8 flex items-center gap-4 font-serif text-2xl italic">
              <span aria-hidden className="bg-accent/30 h-px w-10" />
              {section.signature}
            </p>
          )}
        </div>
      </div>
      {/* Les valeurs */}
      {section.values.length > 0 && (
        <div className="reveal md:col-span-4 md:col-start-9">
          {section.valuesTitle && <h3 className="mb-6 font-sans text-xs font-medium tracking-[0.2em] uppercase">{section.valuesTitle}</h3>}
          <ValueList items={section.values} />
        </div>
      )}
    </section>
  );
}

// ─── Grande phrase ───────────────────────────────────────────

export function StatementSection({ section, as }: { section: StatementData; as: HeadingTag }) {
  return (
    <section className="container-site py-12 text-center md:py-16">
      <div className="reveal mx-auto max-w-4xl">
        <Eyebrow className="mb-6">{section.eyebrow}</Eyebrow>
        <SectionTitle as={as} className="text-4xl leading-tight sm:text-5xl md:text-6xl">
          {section.statement}
        </SectionTitle>
        {section.text && <p className="text-muted mx-auto mt-6 max-w-xl text-lg md:text-xl">{section.text}</p>}
      </div>
    </section>
  );
}

// ─── Catégories de la boutique (médaillons ronds) ────────────

export function CategoriesSection({ section, as }: { section: CategoriesData; as: HeadingTag }) {
  return (
    <section className="py-12 md:py-20">
      <div className="container-site">
        <CenteredHeader eyebrow={section.eyebrow} title={section.title} intro={section.intro} as={as} />
      </div>
      {/* Défilement horizontal sur mobile ; sur grand écran, 5 par ligne, centrés (si moins de 5 catégories) */}
      <ul
        role="list"
        className="container-site flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto pb-4 scrollbar-thin lg:flex-wrap lg:justify-center lg:gap-6 lg:overflow-visible"
      >
        {section.categories.map((c) => (
          <li key={c.slug} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-6rem)/5)]">
            <Link href={siteConfig.routes.category(c.slug)} className="group block text-center">
              <div className="bg-surface ring-border group-hover:ring-accent/40 relative aspect-square overflow-hidden rounded-full ring-1 ring-offset-4 ring-offset-background transition-shadow">
                {c.cover && (
                  <Image
                    src={c.cover.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 18vw, 44vw"
                    className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                  />
                )}
              </div>
              <h3 className="link-line mt-4 text-2xl group-hover:underline">{c.title}</h3>
              <p className="text-muted text-sm">
                {c.count} création{c.count > 1 ? "s" : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ─── Appel à l'action final ──────────────────────────────────

export function CtaSection({ section, as }: { section: CtaData; as: HeadingTag }) {
  if (section.size === "compact") return <CompactCta section={section} as={as} />;
  return (
    <section className="container-site py-12 md:py-16">
      <div className="reveal bg-accent text-accent-foreground rounded-card relative mx-auto space-y-5 overflow-hidden px-6 py-14 text-center md:px-16 md:py-20">
        {/* Arches décoratives en filigrane */}
        <div aria-hidden className="arch border-accent-foreground/10 absolute -bottom-24 -left-10 hidden h-80 w-56 border md:block" />
        <div aria-hidden className="arch border-accent-foreground/10 absolute -top-10 -right-8 hidden h-72 w-48 border md:block" />
        <SectionTitle as={as} className="relative text-current text-4xl sm:text-5xl">
          {section.title}
        </SectionTitle>
        {section.text && <p className="relative mx-auto max-w-xl text-lg opacity-90">{section.text}</p>}
        <div className="relative flex flex-wrap items-center justify-center gap-x-6 gap-y-3 pt-2">
          {section.cta && (
            <SmartLink
              href={section.cta.href}
              className={buttonClass("inverse")}
            >
              {section.cta.label}
            </SmartLink>
          )}
          {section.secondaryCta && (
            <SmartLink href={section.secondaryCta.href} className="link-action inline-flex min-h-11 items-center text-lg focus-visible:outline-accent-foreground">
              {section.secondaryCta.label}
            </SmartLink>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Petit encart discret (ex. lien vers un site ami). Avec image : image en arche,
 * puis le texte et le bouton dessous ; sans image : texte à gauche, bouton à droite.
 */
function CompactCta({ section, as }: { section: CtaData; as: HeadingTag }) {
  const { image } = section;
  const actions = (section.cta || section.secondaryCta) && (
    <div className={`flex shrink-0 flex-wrap items-center justify-center gap-x-6 gap-y-2 ${image ? "pt-2 md:justify-start" : "md:flex-col md:items-end"}`}>
      {section.cta && (
        <SmartLink href={section.cta.href} className={buttonClass()}>
          {section.cta.label}
        </SmartLink>
      )}
      {section.secondaryCta && (
        <SmartLink href={section.secondaryCta.href} className="link-action inline-flex min-h-11 items-center">
          {section.secondaryCta.label}
        </SmartLink>
      )}
    </div>
  );
  return (
    <section className="container-site py-10 md:py-12">
      <div className="reveal bg-secondary rounded-card mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 py-8 text-center md:flex-row md:gap-10 md:px-10 md:text-left">
        {image && (
          <div className="arch relative aspect-[4/5] w-32 shrink-0 overflow-hidden md:w-40">
            <Image src={image.src} alt={image.alt} fill sizes="160px" className="object-cover" />
          </div>
        )}
        <div className="space-y-2 md:flex-1">
          <SectionTitle as={as} className="text-2xl sm:text-3xl">
            {section.title}
          </SectionTitle>
          {section.text && <p className="text-muted max-w-xl">{section.text}</p>}
          {image && actions}
        </div>
        {!image && actions}
      </div>
    </section>
  );
}
