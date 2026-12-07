import Image from "next/image";
import badge from "@/assets/badge.svg";
import type { HeroSection as HeroData } from "@/lib/types";
import { ScrollProgress } from "../ui/scroll-progress";
import { Cta, Eyebrow, type HeadingTag, SectionTitle } from "./shared";

export function HeroSection({ section, as, preload }: { section: HeroData; as: HeadingTag; preload: boolean }) {
  // Grand titre centré puis photo panoramique
  if (section.variant === "editorial") {
    return (
      <section className="pt-10 pb-6 md:pt-20 md:pb-10">
        <div className="container-site reveal text-center">
          <Eyebrow className="mb-5">{section.eyebrow}</Eyebrow>
          <SectionTitle as={as} className="mx-auto max-w-5xl text-4xl sm:text-5xl md:text-6xl lg:text-7xl">
            {section.title}
          </SectionTitle>
          {section.text && <p className="text-muted mx-auto mt-6 max-w-xl text-lg md:text-xl">{section.text}</p>}
          {section.cta && (
            <div className="mt-8">
              <Cta link={section.cta} />
            </div>
          )}
        </div>
        <div className="container-site mt-10 md:mt-16">
          <div className="rounded-card relative aspect-[4/5] overflow-hidden sm:aspect-[3/2] lg:aspect-[21/9]">
            <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
    );
  }

  // Photo pleine largeur, texte clair par-dessus.
  // Le voile (couleur foreground) garde ≥ 65 % d'opacité derrière le texte, pour un contraste
  // AA même sur une photo très claire. Sous lg, le texte peut occuper toute la hauteur : voile
  // dense partout, plus foncé en bas. En grand écran : dégradé depuis la gauche (côté texte).
  if (section.variant === "overlay") {
    return (
      <section className="relative isolate flex min-h-[clamp(30rem,85svh,52rem)] items-end overflow-hidden lg:items-center">
        <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="100vw" className="-z-10 object-cover" />
        <div
          aria-hidden
          className="from-foreground/85 via-foreground/70 to-foreground/65 lg:to-foreground/10 absolute inset-0 -z-10 bg-linear-to-t via-60% lg:bg-linear-to-r lg:via-55%"
        />
        <div className="container-site py-12 md:py-16 lg:py-24 [&_:focus-visible]:outline-surface">
          <div className="reveal max-w-xl space-y-5 md:space-y-6 lg:max-w-lg xl:max-w-xl">
            <Eyebrow color="text-surface">{section.eyebrow}</Eyebrow>
            <SectionTitle as={as} className="text-surface text-[2.5rem] leading-[1.05] sm:text-6xl lg:text-7xl">
              {section.title}
            </SectionTitle>
            {section.text && <p className="text-surface max-w-md text-lg md:text-xl">{section.text}</p>}
            {section.cta && (
              <div className="pt-2">
                <Cta link={section.cta} variant="inverse" />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Photo pleine largeur sans filtre ; le texte est posé dans une étiquette crème (cadre
  // signature) : contraste assuré par le fond de l'étiquette, pas par un voile sur la photo.
  // L'étiquette chevauche le bas de la photo (sans masquer le sujet, quel que soit le cadrage).
  // Le bandeau occupe la hauteur de l'écran (moins le header et le bandeau d'annonce, ~7,5 rem) :
  // la photo prend la place restante, l'étiquette finit donc toujours dans l'écran. Si l'écran
  // est trop bas pour tout contenir, `min-h-fit` laisse le bandeau grandir plutôt que de rogner.
  if (section.variant === "panel") {
    return (
      <section className="flex h-[calc(100svh-8rem)] min-h-fit flex-col md:h-[calc(100svh-7.5rem)] lg:h-[min(calc(100svh-7.5rem),56rem)]">
        <div className="relative min-h-32 flex-1">
          <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="100vw" className="object-cover" />
        </div>
        <div className="container-site relative -mt-12 pb-3 sm:-mt-20 md:-mt-24 lg:-mt-28">
          {/* Filtre « fait main » : ondule légèrement les coutures (jamais le texte) */}
          <svg aria-hidden focusable="false" className="absolute size-0">
            <filter id="hand-stitch" filterUnits="userSpaceOnUse" x="-20" y="-20" width="4000" height="4000">
              <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="5" />
              <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
          {/* Étiquette cousue un peu de travers, avec le bouton du logo cousu à cheval sur le bord.
              Au défilement, elle glisse et pivote légèrement, et le bouton tourne (globals.css). */}
          <ScrollProgress />
          <div className="scroll-drift relative mx-auto max-w-2xl -rotate-[0.6deg] [--stitch-filter:url(#hand-stitch)] split:max-w-5xl md:-rotate-1">
            <Image
              src={badge}
              alt=""
              unoptimized
              className="scroll-spin absolute -top-6 right-5 z-10 size-12 drop-shadow-[0_2px_1.5px_color-mix(in_srgb,var(--color-foreground)_35%,transparent)] sm:-top-8 sm:right-10 sm:size-16 lg:size-[4.5rem] short:-top-5 short:size-11"
            />
            {/* Deux colonnes (tablette et plus, ou écran très bas), centrées verticalement ;
                la colonne du titre colle au titre, une couture la sépare du texte */}
            <div className="reveal arch stitched border-heading/45 bg-background textured relative grid gap-3 border p-5 sm:gap-4 sm:p-9 split:grid-cols-[auto_1fr] split:items-center split:gap-0 lg:px-14 lg:py-11">
              <div className="space-y-3 split:pr-8 lg:pr-10">
                <Eyebrow>{section.eyebrow}</Eyebrow>
                <SectionTitle as={as} className="text-[2rem] leading-[1.05] sm:text-5xl split:max-w-[5.6em] lg:text-6xl short:text-4xl">
                  {section.title}
                </SectionTitle>
              </div>
              <div className="before:border-accent/45 relative space-y-3 pt-4 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-dashed before:[filter:var(--stitch-filter)] sm:space-y-5 sm:pt-5 split:py-2 split:pl-8 split:before:inset-x-auto split:before:inset-y-0 split:before:left-0 split:before:border-t-0 split:before:border-l lg:pl-10">
                {/* Accroche à la façon d'un mot écrit à la main ; s'efface sur écran très bas */}
                {section.text && <p className="text-muted font-serif text-lg leading-snug italic sm:text-2xl short:hidden">{section.text}</p>}
                {section.cta && <Cta link={section.cta} />}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Texte + photo en arche (fenêtre de chapelle), avec un tracé décalé
  if (section.variant === "arch") {
    return (
      <section className="relative overflow-hidden">
        <div className="container-site grid items-center gap-10 py-10 md:grid-cols-12 md:gap-8 md:py-16 lg:py-24">
          <div className="reveal space-y-6 md:col-span-6 lg:col-span-6">
            <Eyebrow>{section.eyebrow}</Eyebrow>
            <SectionTitle as={as} className="text-[2.75rem] leading-[1.05] sm:text-6xl lg:text-7xl xl:text-8xl">
              {section.title}
            </SectionTitle>
            {section.text && <p className="text-muted max-w-md text-lg md:text-xl">{section.text}</p>}
            {section.cta && (
              <div className="pt-2">
                <Cta link={section.cta} />
              </div>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-md md:col-span-5 md:col-start-8 md:max-w-none">
            {/* Tracé d'arche décoratif, décalé derrière la photo */}
            <div aria-hidden className="arch border-accent/25 absolute inset-0 translate-x-4 -translate-y-4 border md:translate-x-6 md:-translate-y-6" />
            <div aria-hidden className="bg-highlight/60 absolute -bottom-6 -left-6 size-28 rounded-full blur-2xl md:size-40" />
            <div className="arch relative aspect-[4/5]">
              <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Texte + photo dans un cadre ornemental (motif réglé dans theme.css : --frame-ornament)
  if (section.variant === "framed") {
    return (
      <section className="container-site grid items-center gap-8 py-10 md:grid-cols-2 md:gap-12 md:py-16 lg:py-20">
        <div className="reveal space-y-5 md:space-y-6">
          <Eyebrow>{section.eyebrow}</Eyebrow>
          <SectionTitle as={as} className="text-4xl sm:text-5xl lg:text-7xl">
            {section.title}
          </SectionTitle>
          {section.text && <p className="text-muted max-w-md text-lg">{section.text}</p>}
          <Cta link={section.cta} />
        </div>
        <div className="relative mx-auto aspect-(--frame-ornament-ratio) w-full max-w-md lg:max-w-lg">
          <div className="absolute inset-x-(--frame-ornament-inset-x) inset-y-(--frame-ornament-inset-y)">
            <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="(min-width: 768px) 35vw, 80vw" className="object-cover" />
          </div>
          <div aria-hidden className="ornament-frame text-accent/80 absolute inset-0" />
        </div>
      </section>
    );
  }

  return (
    <section className="container-site grid items-center gap-8 py-10 md:grid-cols-2 md:gap-12 md:py-16 lg:py-20">
      <div className="reveal space-y-5 md:space-y-6">
        <Eyebrow>{section.eyebrow}</Eyebrow>
        <SectionTitle as={as} className="text-4xl sm:text-5xl lg:text-7xl">
          {section.title}
        </SectionTitle>
        {section.text && <p className="text-muted max-w-md text-lg">{section.text}</p>}
        <Cta link={section.cta} />
      </div>
      <div className="rounded-card relative aspect-[4/5] overflow-hidden">
        <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
    </section>
  );
}
