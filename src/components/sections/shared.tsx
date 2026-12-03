import type { ReactNode } from "react";
import type { Link as LinkValue } from "@/lib/types";
import { ButtonLink, type ButtonVariant } from "../ui/button";

/** Niveau de titre de la section : h1 pour la 1re section de la page, h2 ensuite. */
export type HeadingTag = "h1" | "h2";

/** "et beaucoup de *cœur*" → "et beaucoup de <em>cœur</em>" (accent typographique). */
export function withEmphasis(text: string): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((part, i) => (i % 2 ? <em key={i} className="[color:var(--emphasis-color,inherit)] [font-style:var(--emphasis-style,italic)]">
        {part}
      </em> : part));
}

export function SectionTitle({ as: Tag, className = "", children, id }: { as: HeadingTag; className?: string; children: string; id?: string }) {
  return (
    <Tag id={id} className={className}>
      {withEmphasis(children)}
    </Tag>
  );
}

export function Eyebrow({ children, className = "", color = "text-muted" }: { children?: string; className?: string; color?: string }) {
  if (!children) return null;
  return <p className={`${color} font-serif text-sm font-medium tracking-[0.2em] uppercase ${className}`}>{children}</p>;
}

export function Cta({ link, variant = "primary" }: { link?: LinkValue; variant?: ButtonVariant }) {
  if (!link) return null;
  return (
    <ButtonLink href={link.href} variant={variant}>
      {link.label}
    </ButtonLink>
  );
}

/** 1 → "I", 4 → "IV" : numérotation à l'ancienne (valeurs, offres). */
export function toRoman(n: number): string {
  const table: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [value, letters] of table) {
    while (n >= value) {
      out += letters;
      n -= value;
    }
  }
  return out;
}
