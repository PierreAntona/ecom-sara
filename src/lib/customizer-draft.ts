"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Ruffle } from "./customization";

/**
 * Choix en cours sur la page Personnalisation, tels que saisis (mesures en texte).
 * Gardés le temps de l'onglet (sessionStorage) : revenir du paiement Stripe sans
 * payer ne fait rien perdre. Oubliés après un paiement (page de confirmation).
 */
export type CustomizerDraft = {
  model?: string;
  size?: string;
  height: string;
  width: string;
  thickness: string;
  exterior?: string;
  lining?: string;
  ruffle: Ruffle;
  embroider: boolean;
  embroideryText: string;
  thread?: string;
  comment: string;
};

const EMPTY: CustomizerDraft = { height: "", width: "", thickness: "", ruffle: "none", embroider: false, embroideryText: "", comment: "" };

type State = { draft: CustomizerDraft; update: (patch: Partial<CustomizerDraft>) => void };

export const useCustomizerDraft = create<State>()(
  persist(
    (set) => ({
      draft: EMPTY,
      update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
    }),
    {
      name: "customizer-draft",
      version: 1,
      migrate: () => ({ draft: EMPTY }),
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({ draft: s.draft }),
      // Relu après le montage (Customizer) pour éviter un écart SSR/client
      skipHydration: true,
    },
  ),
);
