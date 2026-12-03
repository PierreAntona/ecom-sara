import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import logo from "@/assets/logo-vertical.svg";
import type { Settings } from "@/lib/types";
import { SmartLink } from "../ui/smart-link";

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="bg-secondary mt-16 md:mt-24">
      <div aria-hidden className="vichy bg-background text-accent h-6 [--vichy-size:0.75rem]" />
      <div className="container-site grid gap-10 py-12 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <Image src={logo} alt={`${settings.name} — accueil`} unoptimized className="h-32 w-auto" />
          </Link>
          <p className="text-muted max-w-sm text-sm">{settings.description}</p>
        </div>

        <nav aria-label="Pied de page">
          <h2 className="mb-2 text-xl">Informations</h2>
          <ul className="space-y-1 text-sm">
            {settings.footerNav.map((l) => (
              <li key={l.href}>
                <SmartLink href={l.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-8">
                  {l.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-2 text-xl">Contact</h2>
          <ul className="space-y-1 text-sm">
            <li>
              <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-11 items-center break-all underline-offset-4 hover:underline md:min-h-8">
                {settings.contactEmail}
              </a>
            </li>
            {settings.socials.map((s) => (
              <li key={s.href}>
                <SmartLink href={s.href} className="min-h-11 underline-offset-4 hover:underline md:min-h-8">
                  {s.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-border border-t">
        <p className="text-muted container-site py-4 text-xs">
          © {settings.name}
          {siteConfig.commerce.taxNotice && ` · ${siteConfig.commerce.taxNotice}`}
        </p>
      </div>
    </footer>
  );
}
