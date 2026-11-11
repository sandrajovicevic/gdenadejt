import type { AreaSlug } from "@/data/areas";

// The part of the data layer that is safe to ship to the browser: types, small pure helpers, and NO data imports.
// Client components (Explorer, PlaceCard, RouteCard, MapView) import from here, never from lib/places.ts,
// so the generated JSON (and everything gated in it) stays on the server.
// Server pages turn a full Place into a PublicPlace with publicPlace() in lib/places.ts.

/** A text in both languages. Either side can be missing. */
export interface Localized {
  sr: string | null;
  en: string | null;
}

export interface PlaceHours {
  /** Free text exactly as the owners typed it. */
  text: string;
  /** ISO date (YYYY-MM-DD) when the owners last checked the hours. Hours without a date are not imported. */
  verified: string;
}

export type Reservation = "required" | "recommended" | "none";

export interface PlacePhoto {
  /** File name inside public/photos/. Use photoSrc(photo) for the URL. */
  file: string;
  /** "own" = taken by the owners, "venue" = used with the venue's permission. Never Google photos. */
  source: "own" | "venue";
  credit: string | null;
}

export type { AreaSlug };

/**
 * Exactly what the browser may receive about a place: the fields the cards, the list and the map render.
 * Gated or unused fields (LGBT basis, independent flag, raw budget figure, address, owners' order text)
 * are not part of this type, so they cannot leak into a client bundle or a page payload.
 */
export interface PublicPlace {
  slug: string;
  /** The place's stable number (position in the full list). */
  no: number;
  name: string;
  areaSlug: AreaSlug;
  lat: number;
  lng: number;
  mapsUrl: string;
  placeType: string;
  indoorOutdoor: string | null;
  /** Band of the figure the owners typed; null until they typed one. */
  budgetBand: string | null;
  take: Localized;
  openingHours: PlaceHours | null;
  photo: PlacePhoto | null;
  sponsored: boolean;
  /** True only when the owners marked it AND SHOW_LGBT_CLAIM is on; otherwise always null. */
  lgbtFriendly: boolean | null;
}

export interface Route {
  /** Readable slug from the Serbian working title, e.g. "vece-u-kinoteci". Stable: used in URLs. */
  slug: string;
  no: number;
  /** Displayed titles: the copy deck's defaults, or whatever the owners typed in the workbook. */
  title: { sr: string; en: string };
  /** Short description by the owners. Always an object; null sides until written. */
  blurb: Localized;
  stops: string[]; // place slugs, in walking order
  /** Approximate walking metres between stops (straight line x1.3). A leg is null when no honest estimate exists. */
  legsM: (number | null)[];
  /** Approximate total walking minutes (the sum of the minutes shown for each leg). Null when crossesRiver. */
  walkMin: number | null;
  /** The straight line between two stops crosses the Sava, so there is no walking estimate. */
  crossesRiver: boolean;
}

// ---------------------------------------------------------------- distances

export const WALK_FACTOR = 1.3; // straight line -> rough street distance
export const WALK_M_PER_MIN = 80;

/** Approximate walking metres between two points: straight line x1.3 (same rule as the routes; not routed). */
export function walkingMetres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dy = (a.lat - b.lat) * 111_320;
  const dx = (a.lng - b.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.round(Math.hypot(dx, dy) * WALK_FACTOR);
}

export const walkingMinutes = (metres: number) => Math.max(1, Math.round(metres / WALK_M_PER_MIN));

/** URL of a place photo (files live in public/photos/). */
export const photoSrc = (photo: PlacePhoto) => `/photos/${encodeURIComponent(photo.file)}`;

/** Budget bands in display order (the filter shows only the bands that at least one place has). */
export const BAND_ORDER = ["Free", "Under 2,000", "2,000-4,000", "4,000-7,000", "7,000+"];
