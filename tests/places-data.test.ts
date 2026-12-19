import { describe, expect, it } from "vitest";
import { SHOW_LGBT_CLAIM } from "@/lib/config";
import { getPlace, nearbyPlaces, places, publicPlace, publicPlaces, routeStops, routes } from "@/lib/places";

describe("published data", () => {
  it("has unique place and route slugs", () => {
    expect(new Set(places.map((p) => p.slug)).size).toBe(places.length);
    expect(new Set(routes.map((r) => r.slug)).size).toBe(routes.length);
  });

  it("only uses stops that are published places, and every route has a leg per gap", () => {
    for (const route of routes) {
      expect(route.stops.length).toBeGreaterThanOrEqual(2);
      expect(routeStops(route)).toHaveLength(route.stops.length);
      expect(route.legsM).toHaveLength(route.stops.length - 1);
    }
  });

  it("keeps every place inside Belgrade", () => {
    for (const p of places) {
      expect(p.lat).toBeGreaterThan(44.6);
      expect(p.lat).toBeLessThan(45.0);
      expect(p.lng).toBeGreaterThan(20.2);
      expect(p.lng).toBeLessThan(20.7);
    }
  });
});

describe("what reaches the browser", () => {
  it("never includes fields that are gated or unused on the client", () => {
    for (const p of publicPlaces) {
      const keys = Object.keys(p);
      for (const hidden of ["lgbtBasis", "independent", "address", "order", "budgetForTwoRsd", "budgetSource"]) {
        expect(keys).not.toContain(hidden);
      }
    }
  });

  it("hides the LGBT claim while the switch is off, even when a place says true", () => {
    const base = places[0];
    const marked = { ...base, lgbtFriendly: true, lgbtBasis: "stated by the owners" };
    expect(SHOW_LGBT_CLAIM).toBe(false);
    expect(publicPlace(marked).lgbtFriendly).toBeNull();
  });

  it("shows a budget band only when the owners typed their own figure", () => {
    const base = places[0];
    expect(publicPlace({ ...base, budgetSource: null, budgetBand: "2,000-4,000" }).budgetBand).toBeNull();
    expect(publicPlace({ ...base, budgetSource: "owners", budgetBand: "2,000-4,000" }).budgetBand).toBe("2,000-4,000");
  });
});

describe("nearbyPlaces", () => {
  it("returns nothing for an unknown slug", () => {
    expect(nearbyPlaces("does-not-exist")).toEqual([]);
  });

  it("is sorted nearest first, bounded, and never includes the place itself", () => {
    const slug = places[0].slug;
    const near = nearbyPlaces(slug, 5, 1500);
    expect(near.length).toBeLessThanOrEqual(5);
    expect(near.every((n) => n.place.slug !== slug && n.metres <= 1500)).toBe(true);
    expect([...near].sort((a, b) => a.metres - b.metres)).toEqual(near);
  });

  it("never offers a place across the river as nearby", () => {
    const left = ["usce", "zemun", "gardos"];
    for (const p of places) {
      const fromLeft = left.includes(p.areaSlug);
      for (const n of nearbyPlaces(p.slug, 20, 100_000)) {
        expect(left.includes(getPlace(n.place.slug)!.areaSlug)).toBe(fromLeft);
      }
    }
  });
});
