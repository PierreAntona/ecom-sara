import Link from "next/link";
import type { ComponentProps } from "react";

/** min-h-11 = 44 px : taille minimale recommandée des cibles tactiles (WCAG 2.5.5). */
const base =
  "inline-flex items-center justify-center gap-2 rounded-button [corner-shape:var(--button-corner-shape,round)] transition-colors disabled:cursor-not-allowed disabled:opacity-50";
/** Trait du bouton principal (style, épaisseur, forme des coins : theme.css) */
const frame =
  "min-h-11 px-6 py-2.5 text-sm font-medium [letter-spacing:var(--button-tracking,normal)] [text-transform:var(--button-transform,none)] border [border-style:var(--button-line-style,solid)] [border-width:var(--button-line-width,1px)]";
const variants = {
  primary: `${frame} border-accent text-accent hover:bg-accent/10`,
  /** Sur fond foncé (bg-accent) */
  inverse: `${frame} border-accent-foreground text-accent-foreground hover:bg-accent-foreground/10 focus-visible:outline-accent-foreground`,
  outline:
    "min-h-11 px-1 font-serif text-lg italic text-accent underline decoration-1 underline-offset-[6px] [text-decoration-style:var(--link-line-style,solid)] hover:decoration-2 hover:[text-decoration-style:solid]",
  link: "py-1 font-serif text-lg italic text-accent underline underline-offset-4 decoration-1 hover:decoration-2",
};
export type ButtonVariant = keyof typeof variants;

export const buttonClass = (variant: ButtonVariant = "primary", className = "") => `${base} ${variants[variant]} ${className}`;

export function Button({ variant, className, type = "button", ...props }: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

/** Lien stylé en bouton. Les URL externes s'ouvrent dans un nouvel onglet (annoncé aux lecteurs d'écran). */
export function ButtonLink({
  variant,
  className,
  href,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string; variant?: ButtonVariant }) {
  const cls = buttonClass(variant, className);
  if (isExternal(href)) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
        <NewTabHint />
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...props}>
      {children}
    </Link>
  );
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** Icône + texte invisible "(nouvel onglet)" pour les liens externes. */
export function NewTabHint() {
  return (
    <>
      <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </svg>
      <span className="sr-only"> (nouvel onglet)</span>
    </>
  );
}
