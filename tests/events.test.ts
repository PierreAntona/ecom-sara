import { describe, expect, it } from "vitest";
import { eventDateTag, formatEventDate, selectPast, selectUpcoming, todayIso } from "@/lib/events";
import type { ShopEvent } from "@/lib/types";

const ev = (slug: string, kind: ShopEvent["kind"], startDate?: string, endDate?: string): ShopEvent => ({
  slug,
  kind,
  title: slug,
  startDate,
  endDate,
  photos: [],
});

const events = [
  ev("marche-ete", "event", "2026-07-04"),
  ev("marche-noel", "event", "2026-12-12", "2026-12-13"),
  ev("salon", "event", "2026-12-20"),
  ev("collection-printemps", "collection", "2027-03-01"),
  ev("nouveau-sac", "product"), // sans date : « Bientôt »
  ev("marche-automne", "event", "2026-10-10"),
];

describe("rendez-vous : à venir / passés", () => {
  it("garde un évènement à venir jusqu'à son dernier jour inclus", () => {
    const upcoming = selectUpcoming(events, "2026-12-13", "all", 10).map((e) => e.slug);
    expect(upcoming).toEqual(["marche-noel", "salon", "collection-printemps", "nouveau-sac"]);
  });

  it("filtre évènements / annonces et respecte la limite", () => {
    expect(selectUpcoming(events, "2026-12-14", "events", 10).map((e) => e.slug)).toEqual(["salon"]);
    expect(selectUpcoming(events, "2026-12-14", "announcements", 10).map((e) => e.slug)).toEqual(["collection-printemps", "nouveau-sac"]);
    expect(selectUpcoming(events, "2026-12-14", "all", 1).map((e) => e.slug)).toEqual(["salon"]);
  });

  it("liste les évènements passés du plus récent au plus ancien, sans les annonces", () => {
    expect(selectPast(events, "2027-06-01", 3).map((e) => e.slug)).toEqual(["salon", "marche-noel", "marche-automne"]);
    expect(selectPast(events, "2026-12-13", 10).map((e) => e.slug)).toEqual(["marche-automne", "marche-ete"]);
  });

  it("calcule la date du jour dans le fuseau de la boutique", () => {
    // 23 h 30 UTC le 31 décembre = déjà le 1er janvier à Paris
    expect(todayIso("Europe/Paris", new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
});

describe("rendez-vous : affichage des dates", () => {
  it("écrit les dates en toutes lettres", () => {
    expect(formatEventDate("2026-12-12")).toBe("Samedi 12 décembre 2026");
    expect(formatEventDate("2026-12-12", "2026-12-13")).toBe("Samedi 12 et dimanche 13 décembre 2026");
    expect(formatEventDate("2026-12-01", "2026-12-20")).toBe("Du 1er au 20 décembre 2026");
    expect(formatEventDate("2026-11-28", "2026-12-03")).toBe("Du 28 novembre au 3 décembre 2026");
    expect(formatEventDate("2026-12-30", "2027-01-02")).toBe("Du 30 décembre 2026 au 2 janvier 2027");
  });

  it("prépare l'étiquette calendrier", () => {
    expect(eventDateTag("2026-12-12")).toEqual({ day: "12", month: "déc." });
    expect(eventDateTag("2026-12-12", "2026-12-13")).toEqual({ day: "12–13", month: "déc." });
  });
});
