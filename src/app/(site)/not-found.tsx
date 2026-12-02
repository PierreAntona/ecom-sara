import { ButtonLink } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function NotFound() {
  return (
    <div className="container-site py-16 text-center md:py-24">
      <h1 className="text-4xl sm:text-5xl">Page introuvable</h1>
      <p className="text-muted mt-4">Cette page n&apos;existe pas, ou plus.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
        <ButtonLink href={siteConfig.routes.shop} variant="outline">
          Voir les créations
        </ButtonLink>
      </div>
    </div>
  );
}
