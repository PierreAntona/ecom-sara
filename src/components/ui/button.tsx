import Link from "next/link";
import type { ComponentProps } from "react";

/** min-h-11 = 44 px : taille minimale recommandée des cibles tactiles (WCAG 2.5.5). */
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-button px-6 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const variants = {
  primary: "bg-accent text-accent-foreground hover:bg-accent/90",
  outline: "border border-accent text-accent hover:bg-accent hover:text-accent-foreground",
  link: "min-h-0 px-0 py-1 text-accent underline underline-offset-4 decoration-1 hover:decoration-2",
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
