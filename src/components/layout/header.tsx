import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo.svg";
import type { Settings } from "@/lib/types";
import { CartButton } from "../cart/cart-button";
import { AnnouncementBar } from "./announcement-bar";
import { HeaderHeight } from "./header-height";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export function Header({ settings }: { settings: Settings }) {
  return (
    <>
      {/* Le bandeau défile avec la page ; seul le menu reste fixé en haut */}
      {settings.announcement && <AnnouncementBar message={settings.announcement} />}
      <header id="site-header" className="bg-background/95 border-border sticky top-0 z-40 border-b backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <HeaderHeight targetId="site-header" />
        <div className="container-site relative flex h-16 items-center justify-between gap-4 md:h-20">
          <MobileMenu links={settings.mainNav} />

          <Link href="/" className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0">
            <Image src={logo} alt={`${settings.name} — accueil`} priority unoptimized className="h-11 w-auto md:h-14" />
          </Link>

          <nav aria-label="Menu principal" className="hidden md:block">
            <NavLinks
              links={settings.mainNav}
              className="flex items-center gap-8 font-serif text-lg"
              linkClassName="flex min-h-11 items-center underline-offset-8 hover:underline"
            />
          </nav>

          <CartButton />
        </div>
      </header>
    </>
  );
}
