import Image from "next/image";
import type { HeroSection as HeroData } from "@/lib/types";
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
  if (section.variant === "panel") {
    return (
      <section className="relative">
        <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-[clamp(30rem,72svh,46rem)]">
          <Image src={section.image.src} alt={section.image.alt} fill preload={preload} sizes="100vw" className="object-cover" />
        </div>
        <div className="container-site relative -mt-16 sm:-mt-24 lg:-mt-28">
          {/* Grand écran : étiquette large et basse, titre à gauche, texte et bouton à droite */}
          <div className="reveal arch border-heading/45 bg-background/95 grid max-w-2xl gap-4 border p-6 sm:p-10 md:gap-5 lg:max-w-5xl lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-12 lg:px-12 lg:py-10">
            <div className="space-y-4">
              <Eyebrow>{section.eyebrow}</Eyebrow>
              <SectionTitle as={as} className="text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
                {section.title}
              </SectionTitle>
            </div>
            <div className="space-y-5">
              {section.text && <p className="text-muted text-lg">{section.text}</p>}
              {section.cta && <Cta link={section.cta} />}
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
