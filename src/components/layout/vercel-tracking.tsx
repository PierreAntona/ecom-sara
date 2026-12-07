"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Paramètres d'URL à ne jamais transmettre (identifiant de session Stripe au retour du paiement). */
const PRIVATE_PARAMS = ["session_id"];

function stripPrivateParams<T extends { url: string }>(event: T): T {
  const url = new URL(event.url);
  for (const param of PRIVATE_PARAMS) url.searchParams.delete(param);
  return { ...event, url: url.toString() };
}

/**
 * Mesure d'audience Vercel (sans cookie) et Core Web Vitals des vrais visiteurs.
 * N'envoie rien en développement ; actif uniquement une fois déployé sur Vercel
 * avec Web Analytics et Speed Insights activés dans le projet.
 */
export function VercelTracking() {
  return (
    <>
      <Analytics beforeSend={stripPrivateParams} />
      <SpeedInsights beforeSend={stripPrivateParams} />
    </>
  );
}
