"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { siteConfig } from "@/config/site";

/**
 * Panier 100 % client (localStorage). Les infos affichées (titre, prix,
 * image) ne sont qu'un aperçu : au paiement, le serveur relit les prix dans
 * src/content (cf. /api/checkout). Le client ne peut donc pas tricher sur les prix.
 */
export type CartLine = {
  /** Slug du produit (src/content/products). */
  slug: string;
  variantId: string;
  quantity: number;
  // aperçu pour l'affichage
  title: string;
  variantLabel: string;
  unitPrice: number;
  imageSrc: string | null;
};

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  /** Dernier message pour les lecteurs d'écran (zone aria-live). */
  announcement: string;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (slug: string, variantId: string, quantity: number) => void;
  remove: (slug: string, variantId: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

const same = (l: CartLine, slug: string, variantId: string) => l.slug === slug && l.variantId === variantId;
const clamp = (q: number) => Math.max(0, Math.min(siteConfig.commerce.maxQuantityPerLine, Math.floor(q)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      announcement: "",
      add: (line, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => same(l, line.slug, line.variantId));
          const lines = existing
            ? s.lines.map((l) => (l === existing ? { ...l, ...line, quantity: clamp(l.quantity + quantity) } : l))
            : [...s.lines, { ...line, quantity: clamp(quantity) }];
          return { lines, isOpen: true, announcement: `« ${line.title} »${line.variantLabel ? ` (${line.variantLabel})` : ""} ajouté au panier.` };
        }),
      setQuantity: (slug, variantId, quantity) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (same(l, slug, variantId) ? { ...l, quantity: clamp(quantity) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (slug, variantId) =>
        set((s) => {
          const removed = s.lines.find((l) => same(l, slug, variantId));
          return {
            lines: s.lines.filter((l) => l !== removed),
            announcement: removed ? `« ${removed.title} » retiré du panier.` : "",
          };
        }),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "cart",
      version: 2,
      // Format de panier modifié → on repart d'un panier vide
      migrate: () => ({ lines: [] }),
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      // Réhydraté après le montage (CartDrawer) pour éviter un écart SSR/client
      skipHydration: true,
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0);
