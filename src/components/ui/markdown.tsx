import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { isExternal } from "./button";

/** "Article 3 - Prix" → "article-3-prix" (ancres du sommaire) */
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Titres "## …" d'un texte Markdown (pour le sommaire). */
export const markdownHeadings = (md: string) =>
  [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ text: m[1].trim(), id: slugify(m[1]) }));

const textOf = (children: unknown): string =>
  typeof children === "string" ? children : Array.isArray(children) ? children.map(textOf).join("") : "";

const components: Components = {
  h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  a: ({ href = "#", children }) =>
    isExternal(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
    ) : (
      <a href={href}>{children}</a>
    ),
};

/**
 * Rendu Markdown côté serveur (aucun JS envoyé au navigateur).
 * Le contenu vient du repo : pas de HTML brut autorisé, seulement du Markdown.
 */
export function MarkdownText({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`prose-site ${className}`}>
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </Markdown>
    </div>
  );
}

