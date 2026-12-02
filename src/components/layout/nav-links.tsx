"use client";

import { usePathname } from "next/navigation";
import type { Link as LinkValue } from "@/lib/types";
import { SmartLink } from "../ui/smart-link";

/** Liens de navigation avec aria-current sur la page en cours. */
export function NavLinks({ links, className, linkClassName }: { links: LinkValue[]; className?: string; linkClassName?: string }) {
  const pathname = usePathname();
  return (
    <ul className={className}>
      {links.map((l) => {
        const current = l.href === pathname || (l.href !== "/" && pathname.startsWith(`${l.href}/`));
        return (
          <li key={l.href}>
            {current ? (
              <a href={l.href} aria-current="page" className={`${linkClassName} underline underline-offset-8`}>
                {l.label}
              </a>
            ) : (
              <SmartLink href={l.href} className={linkClassName}>
                {l.label}
              </SmartLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
