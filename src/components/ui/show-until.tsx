"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { todayIso } from "@/lib/events";

const subscribe = () => () => {};

/**
 * Affiche son contenu jusqu'à la date `until` incluse (« AAAA-MM-JJ »).
 * Les pages sont générées au build : si le site n'a pas été reconstruit depuis,
 * un rendez-vous terminé est masqué dans le navigateur. Le HTML statique l'affiche
 * toujours (rendu serveur = au build, où il était encore à venir).
 */
export function ShowUntil({ until, children }: { until: string; children: ReactNode }) {
  const expired = useSyncExternalStore(
    subscribe,
    () => todayIso(siteConfig.timeZone) > until,
    () => false,
  );
  return expired ? null : children;
}
