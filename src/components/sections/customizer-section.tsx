import type { CustomizerSection as CustomizerData } from "@/lib/types";
import { Customizer } from "../customizer/customizer";
import { Eyebrow, type HeadingTag, SectionTitle } from "./shared";

/** Personnalisation : en-tête de la page, puis le parcours (format, tissu, aperçu, demande). */
export function CustomizerSection({ section, as }: { section: CustomizerData; as: HeadingTag }) {
  return (
    <section className="container-site py-12 md:py-16">
      <header className="reveal mb-10 max-w-3xl md:mb-14">
        <Eyebrow className="mb-4">{section.eyebrow}</Eyebrow>
        <SectionTitle as={as} className="text-4xl sm:text-5xl lg:text-6xl">
          {section.title}
        </SectionTitle>
        {section.intro && <p className="text-muted mt-5 font-serif text-xl leading-snug italic sm:text-2xl">{section.intro}</p>}
      </header>
      <Customizer formats={section.formats} fabrics={section.fabrics} previews={section.previews} note={section.note} requestIntro={section.requestIntro} heading={as === "h1" ? "h2" : "h3"} />
    </section>
  );
}
