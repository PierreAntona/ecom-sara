"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";

/** Erreur inattendue dans une page : message clair plutôt qu'un écran blanc. */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="container-site py-16 text-center md:py-24">
      <h1 className="text-4xl sm:text-5xl">Oups, un petit souci</h1>
      <p className="text-muted mx-auto mt-4 max-w-md">
        Cette page n&apos;a pas pu s&apos;afficher. Réessaie dans un instant ; si le problème persiste, écris-moi.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Réessayer</Button>
        <ButtonLink href="/" variant="outline">
          Retour à l&apos;accueil
        </ButtonLink>
      </div>
    </div>
  );
}
