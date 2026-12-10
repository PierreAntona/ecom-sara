import { isValidElement, type ReactNode } from "react";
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

/** "***Article 1*** – [Prix](#prix)" → "Article 1 – Prix" : texte d'un titre sans sa mise en forme. */
export const plainText = (md: string) =>
  md
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // liens et images → leur texte
    .replace(/\\([\\`*_{}[\]()#+.!-])/g, "$1") // caractères échappés
    .replace(/(\*+|_{2,}|~~|`)/g, "") // gras, italique, barré, code
    .replace(/(^|\s)_+|_+(\s|$)/g, "$1$2") // italique en _…_
    .replace(/\s+/g, " ")
    .trim();

/** Titres "## …" d'un texte Markdown (pour le sommaire). */
export const markdownHeadings = (md: string) =>
  [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const text = plainText(m[1]);
    return { text, id: slugify(text) };
  });

/** Texte brut d'un titre rendu (y compris dans <em>, <strong>, <a>…), pour son ancre. */
const textOf = (children: ReactNode): string =>
  typeof children === "string" || typeof children === "number"
    ? String(children)
    : Array.isArray(children)
      ? children.map(textOf).join("")
      : isValidElement<{ children?: ReactNode }>(children)
        ? textOf(children.props.children)
        : "";

const components: Components = {
  // Le titre de la page est déjà le seul h1 : un « # … » du texte devient un h2.
  h1: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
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

