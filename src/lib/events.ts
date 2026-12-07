import type { ShopEvent } from "./types";

/**
 * Rendez-vous et annonces : tri « à venir / passés » et affichage des dates.
 * Fonctions pures (sans accès au contenu) : utilisables au build comme dans le
 * navigateur. Les dates sont des chaînes ISO « AAAA-MM-JJ », comparables telles quelles.
 */

/** Date du jour « AAAA-MM-JJ » dans le fuseau donné (ex. Europe/Paris). */
export function todayIso(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Dernier jour du rendez-vous (undefined si pas encore daté). */
export const lastDay = (e: Pick<ShopEvent, "startDate" | "endDate">) => e.endDate ?? e.startDate;

/** Pas encore terminé (le jour même compte comme « à venir »), ou pas encore daté. */
export const isUpcoming = (e: ShopEvent, today: string) => {
  const end = lastDay(e);
  return !end || end >= today;
};

export type UpcomingSource = "all" | "events" | "announcements";

/**
 * Rendez-vous à venir, du plus proche au plus lointain ; les annonces sans date
 * (« Bientôt ») viennent après.
 */
export function selectUpcoming(events: ShopEvent[], today: string, source: UpcomingSource, limit: number): ShopEvent[] {
  return events
    .filter((e) => (source === "events" ? e.kind === "event" : source === "announcements" ? e.kind !== "event" : true))
    .filter((e) => isUpcoming(e, today))
    .sort((a, b) => (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999") || a.title.localeCompare(b.title))
    .slice(0, limit);
}

/** Évènements terminés (marchés, salons…), du plus récent au plus ancien. */
export function selectPast(events: ShopEvent[], today: string, limit: number): ShopEvent[] {
  return events
    .filter((e) => e.kind === "event" && !isUpcoming(e, today))
    .sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? "") || a.title.localeCompare(b.title))
    .slice(0, limit);
}

// ─── Affichage des dates ─────────────────────────────────────

const LOCALE = "fr-FR";
/** Les dates ISO sont lues en UTC : pas de décalage d'un jour selon le fuseau. */
const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE, { timeZone: "UTC", ...options }).format(parse(iso));
const dayOf = (iso: string) => {
  const d = parse(iso).getUTCDate();
  return d === 1 ? "1er" : String(d);
};
const month = (iso: string) => fmt(iso, { month: "long" });
const year = (iso: string) => iso.slice(0, 4);
const weekday = (iso: string) => fmt(iso, { weekday: "long" });
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);

/**
 * Date en toutes lettres :
 * « Samedi 13 décembre 2026 », « Samedi 13 et dimanche 14 décembre 2026 »,
 * « Du 1er au 20 décembre 2026 », « Du 28 novembre au 3 décembre 2026 »…
 */
export function formatEventDate(start: string, end?: string): string {
  if (!end || end <= start) return capitalize(`${weekday(start)} ${dayOf(start)} ${month(start)} ${year(start)}`);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  if (sameMonth && daysBetween(start, end) === 1) {
    return capitalize(`${weekday(start)} ${dayOf(start)} et ${weekday(end)} ${dayOf(end)} ${month(end)} ${year(end)}`);
  }
  if (sameMonth) return `Du ${dayOf(start)} au ${dayOf(end)} ${month(end)} ${year(end)}`;
  if (year(start) === year(end)) return `Du ${dayOf(start)} ${month(start)} au ${dayOf(end)} ${month(end)} ${year(end)}`;
  return `Du ${dayOf(start)} ${month(start)} ${year(start)} au ${dayOf(end)} ${month(end)} ${year(end)}`;
}

/** Étiquette courte façon calendrier : { day: "13–14", month: "déc." }. */
export function eventDateTag(start: string, end?: string): { day: string; month: string } {
  const sameMonth = !!end && end > start && start.slice(0, 7) === end.slice(0, 7);
  return {
    day: sameMonth ? `${parse(start).getUTCDate()}–${parse(end).getUTCDate()}` : String(parse(start).getUTCDate()),
    month: fmt(start, { month: "short" }),
  };
}
