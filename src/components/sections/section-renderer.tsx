import type { Section } from "@/lib/types";
import { CustomizerSection } from "./customizer-section";
import { PastEventsSection, UpcomingEventsSection } from "./event-sections";
import { HeroSection } from "./hero-section";
import { CategoriesSection, CtaSection, ManifestoSection, OffersSection, QuoteSection, StatementSection, ValuesSection } from "./misc-sections";
import { ProductGridSection } from "./product-grid-section";
import { TextImageSection } from "./text-image-section";
import { TextSection } from "./text-section";

/**
 * Rend les sections d'une page.
 * Nouveau type de section : schéma (keystatic.config.tsx), type (src/lib/types.ts),
 * conversion (src/lib/content.ts), composant dans ce dossier, puis un `case` ici.
 *
 * Hiérarchie des titres : la 1re section porte le h1 de la page, les
 * suivantes des h2 (un seul h1 par page, aucun niveau sauté).
 */
export function SectionRenderer({ sections }: { sections: Section[] }) {
  return (
    <>
      {sections.map((section, i) => {
        const as = i === 0 ? "h1" : "h2";
        const key = `${section.type}-${i}`;
        switch (section.type) {
          case "hero":
            return <HeroSection key={key} section={section} as={as} preload={i === 0} />;
          case "textImage":
            return <TextImageSection key={key} section={section} as={as} />;
          case "text":
            return <TextSection key={key} section={section} as={as} />;
          case "quote":
            return <QuoteSection key={key} section={section} />;
          case "productGrid":
            return <ProductGridSection key={key} section={section} as={as} id={`${key}-title`} />;
          case "categories":
            return <CategoriesSection key={key} section={section} as={as} />;
          case "offers":
            return <OffersSection key={key} section={section} as={as} />;
          case "statement":
            return <StatementSection key={key} section={section} as={as} />;
          case "values":
            return <ValuesSection key={key} section={section} as={as} />;
          case "manifesto":
            return <ManifestoSection key={key} section={section} as={as} />;
          case "cta":
            return <CtaSection key={key} section={section} as={as} />;
          case "upcomingEvents":
            return <UpcomingEventsSection key={key} section={section} as={as} />;
          case "pastEvents":
            return <PastEventsSection key={key} section={section} as={as} />;
          case "customizer":
            return <CustomizerSection key={key} section={section} as={as} />;
        }
      })}
    </>
  );
}
