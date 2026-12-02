import Image from "next/image";
import type { HeroSection as HeroData } from "@/lib/types";
import { Cta, Eyebrow, type HeadingTag, SectionTitle } from "./shared";

export function HeroSection({ section, as, priority }: { section: HeroData; as: HeadingTag; priority: boolean }) {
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
            <Image src={section.image.src} alt={section.image.alt} fill priority={priority} sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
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
              <Image src={section.image.src} alt={section.image.alt} fill priority={priority} sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
            </div>
          </div>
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
        <Image src={section.image.src} alt={section.image.alt} fill priority={priority} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
    </section>
  );
}
