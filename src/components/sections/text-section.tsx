import type { TextSection as TextData } from "@/lib/types";
import { MarkdownText, markdownHeadings } from "../ui/markdown";
import { Eyebrow, type HeadingTag, SectionTitle } from "./shared";

export function TextSection({ section, as }: { section: TextData; as: HeadingTag }) {
  const titleSize = as === "h1" ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl sm:text-4xl lg:text-5xl";
  const lead = section.lead && <p className="font-serif text-2xl leading-snug md:text-3xl">{section.lead}</p>;

  // Récit long : titre collant à gauche, texte à droite (grand écran)
  if (section.layout === "split") {
    return (
      <section className="container-site grid gap-6 py-12 md:grid-cols-12 md:gap-12 md:py-20">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-[calc(var(--header-height)+1.5rem)]">
            <Eyebrow className="mb-4">{section.eyebrow}</Eyebrow>
            {section.title && (
              <SectionTitle as={as} className={titleSize}>
                {section.title}
              </SectionTitle>
            )}
          </div>
        </div>
        <div className="reveal space-y-6 md:col-span-7 md:col-start-6">
          {lead}
          <MarkdownText>{section.body}</MarkdownText>
        </div>
      </section>
    );
  }

  const headings = section.toc ? markdownHeadings(section.body) : [];
  return (
    <section className="container-site py-10 md:py-14">
      <Eyebrow className="mb-4">{section.eyebrow}</Eyebrow>
      {section.title && (
        <SectionTitle as={as} className={`mb-8 ${titleSize}`}>
          {section.title}
        </SectionTitle>
      )}
      {headings.length > 0 ? (
        <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-16">
          <Toc headings={headings} />
          <MarkdownText>{section.body}</MarkdownText>
        </div>
      ) : (
        <div className="space-y-6">
          {lead}
          <MarkdownText>{section.body}</MarkdownText>
        </div>
      )}
    </section>
  );
}

/** Sommaire : liste repliable sur mobile, colonne collante sur grand écran. */
function Toc({ headings }: { headings: { text: string; id: string }[] }) {
  const list = (
    <ol className="border-border space-y-1 border-l text-sm">
      {headings.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className="link-line hover:border-accent -ml-px block border-l-2 border-transparent py-1.5 pl-3 hover:underline">
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <details className="border-control-border rounded-card border px-4 py-3 lg:hidden">
        <summary className="min-h-8 cursor-pointer font-medium">Sommaire</summary>
        <nav aria-label="Sommaire" className="mt-3">
          {list}
        </nav>
      </details>
      <nav aria-label="Sommaire" className="hidden lg:block">
        <div className="sticky top-[calc(var(--header-height)+1.5rem)]">{list}</div>
      </nav>
    </>
  );
}
