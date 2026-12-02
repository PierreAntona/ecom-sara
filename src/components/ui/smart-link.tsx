import Link from "next/link";
import type { ReactNode } from "react";
import { isExternal, NewTabHint } from "./button";

/** Lien interne (next/link) ou externe (nouvel onglet annoncé), selon l'URL. */
export function SmartLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  if (isExternal(href)) {
    return (
      <a href={href} className={`inline-flex items-center gap-1.5 ${className ?? ""}`} target="_blank" rel="noopener noreferrer">
        {children}
        <NewTabHint />
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
