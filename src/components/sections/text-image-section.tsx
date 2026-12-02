import Image from "next/image";
import type { TextImageSection as TextImageData } from "@/lib/types";
import { MarkdownText } from "../ui/markdown";
import { Cta, Eyebrow, type HeadingTag, SectionTitle } from "./shared";

export function TextImageSection({ section, as }: { section: TextImageData; as: HeadingTag }) {
  const imageLeft = section.imagePosition === "left";
  return (
    <section className="container-site grid items-center gap-8 py-12 md:grid-cols-12 md:gap-12 md:py-20">
      <div className={`reveal space-y-5 md:col-span-6 ${imageLeft ? "md:order-2 md:col-start-7" : ""}`}>
        <Eyebrow>{section.eyebrow}</Eyebrow>
        {section.title && (
          <SectionTitle as={as} className="text-3xl sm:text-4xl lg:text-5xl">
            {section.title}
          </SectionTitle>
        )}
        <MarkdownText>{section.body}</MarkdownText>
        {section.highlights.length ? (
          // Liste de termes/définitions : lue "Origine : Madagascar" par les lecteurs d'écran
          <dl className="border-border grid gap-x-6 gap-y-4 border-t pt-6 sm:grid-cols-3">
            {section.highlights.map((h) => (
              <div key={h.label}>
                <dt className="text-muted text-xs font-medium tracking-[0.15em] uppercase">{h.label}</dt>
                <dd className="mt-1 font-serif text-xl">{h.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {section.cta && (
          <div className="pt-2">
            <Cta link={section.cta} variant="outline" />
          </div>
        )}
      </div>
      <div className={`relative md:col-span-5 ${imageLeft ? "md:order-1 md:col-start-1" : "md:col-start-8"}`}>
        {/* Photo en arche, posée sur une forme colorée décalée */}
        <div aria-hidden className={`arch bg-highlight/50 absolute inset-0 translate-y-5 ${imageLeft ? "-translate-x-5" : "translate-x-5"}`} />
        <div className="arch relative aspect-[4/5]">
          <Image src={section.image.src} alt={section.image.alt} fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
