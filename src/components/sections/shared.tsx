import type { ReactNode } from "react";
import type { IconName, Link as LinkValue } from "@/lib/types";
import { ButtonLink, type ButtonVariant } from "../ui/button";

/** Niveau de titre de la section : h1 pour la 1re section de la page, h2 ensuite. */
export type HeadingTag = "h1" | "h2";

/** "et beaucoup de *cœur*" → "et beaucoup de <em>cœur</em>" (accent typographique). */
export function withEmphasis(text: string): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((part, i) => (i % 2 ? <em key={i} className="text-accent italic">{part}</em> : part));
}

export function SectionTitle({ as: Tag, className = "", children, id }: { as: HeadingTag; className?: string; children: string; id?: string }) {
  return (
    <Tag id={id} className={className}>
      {withEmphasis(children)}
    </Tag>
  );
}

export function Eyebrow({ children, className = "" }: { children?: string; className?: string }) {
  if (!children) return null;
  return <p className={`text-muted text-xs font-medium tracking-[0.2em] uppercase ${className}`}>{children}</p>;
}

export function Cta({ link, variant = "primary" }: { link?: LinkValue; variant?: ButtonVariant }) {
  if (!link) return null;
  return (
    <ButtonLink href={link.href} variant={variant}>
      {link.label}
    </ButtonLink>
  );
}

const iconPaths: Record<IconName, ReactNode> = {
  sparkle: <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z" />,
  pencil: <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3" />,
  dove: <path d="M3 13c3.5.5 6-1 7.5-4.5C11.6 6 13.5 4.5 16 4.5c1.4 0 2.4.7 3 1.7L22 7l-3 1c0 6.5-4.5 11-11 11H5l2-2.5C5 16 3.6 14.8 3 13zM16 7.5h.01" />,
  flower: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9V4m0 16v-5m3-3h5M4 12h5m5.1-2.1 3.5-3.5M6.4 17.6l3.5-3.5m4.2 0 3.5 3.5M6.4 6.4l3.5 3.5" />,
  gift: <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10.5 3 8 3.5 7 7 12 7zm0 0s1.5-4 4-3.5S17 7 12 7z" />,
  truck: <path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7zM7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />,
  leaf: <path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15zM5 19l7-7" />,
  cross: <path d="M12 3v18M7 8h10" />,
  sun: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />,
  scissors: <path d="M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />,
};

/** Icône décorative (toujours aria-hidden : le libellé voisin porte le sens). */
export function Icon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {iconPaths[name]}
    </svg>
  );
}


/** Flèche pour les liens « en savoir plus ». */
export function ArrowIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`transition-transform motion-safe:group-hover:translate-x-1 ${className}`}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
