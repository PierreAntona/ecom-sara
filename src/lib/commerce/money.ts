import { siteConfig } from "@/config/site";

const formatter = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency.toUpperCase(),
});

/** 7.5 → "7,50 €" */
export function formatPrice(amount: number | null | undefined) {
  return amount == null ? "" : formatter.format(amount);
}

/** Les prix sont saisis en euros dans src/content ; Stripe attend des centimes. */
export const toCents = (amount: number) => Math.round(amount * 100);
export const fromCents = (cents: number | null | undefined) => (cents ?? 0) / 100;
