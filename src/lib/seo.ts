import type { Metadata } from "next";
import { getPlace, type Place, type Route } from "@/lib/places";
import {
  ALLOW_INDEXING,
  SITE_NAME,
  SITE_URL,
  languageAlternates,
  pageUrl,
  paths,
  type SiteLang,
} from "@/lib/site";

// Structured data (JSON-LD) and page metadata.
// Rule: only facts we hold. No ratings, no reviews, no opening hours (ours are free text and
// unverified until the owners fill them in), no prices: the budget band is added only for a place whose
// owners typed their own figure (budgetSource "owners").

export type JsonLd = Record<string, unknown>;

/**
 * Serialises JSON-LD for <script type="application/ld+json" dangerouslySetInnerHTML={{ __html }} />.
 * Escapes <, > and & (so "</script>" or "<!--" inside a value cannot end the script element)
 * and the two line separators that are invalid in some JS parsers.
 */
export function jsonLdScript(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

const LOCALE: Record<SiteLang, string> = { sr: "sr-Latn-RS", en: "en" };

// ---------------------------------------------------------------- metadata

export interface PageMetaInput {
  lang: SiteLang;
  /** Language-neutral path from `paths.*` in lib/site, e.g. paths.place(slug). "" for the home page. */
  path: string;
  title: string;
  description?: string;
}

/**
 * Metadata for one page: canonical URL, hreflang alternates (sr / en / x-default), Open Graph basics
 * and the noindex switch. Return it from generateMetadata. Titles are used as given.
 */
export function pageMetadata({ lang, path, title, description }: PageMetaInput): Metadata {
  const url = pageUrl(lang, path);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url,
      title,
      description,
      locale: lang === "sr" ? "sr_RS" : "en_US",
      alternateLocale: lang === "sr" ? "en_US" : "sr_RS",
    },
    robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
  };
}

// ---------------------------------------------------------------- JSON-LD builders

export function websiteJsonLd(lang: SiteLang, description?: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: pageUrl(lang),
    inLanguage: LOCALE[lang],
    ...(description ? { description } : {}),
  };
}

/** schema.org type for a place, from the master list's place type (and, for venues, the name). */
export function schemaType(place: Pick<Place, "placeType" | "name">): string {
  const name = place.name.toLowerCase();
  switch (place.placeType) {
    case "Restaurant":
      return "Restaurant";
    case "Café":
      return "CafeOrCoffeeShop";
    case "Bar / wine bar":
      return "BarOrPub";
    case "Dessert / bakery":
      return "Bakery";
    case "Museum / gallery":
      return name.includes("galerija") || name.includes("gallery") ? "ArtGallery" : "Museum";
    case "Cinema / theatre / live music":
      if (name.includes("pozori") || name.includes("theat")) return "PerformingArtsTheater";
      if (name.includes("bioskop") || name.includes("kino") || name.includes("cinema")) return "MovieTheater";
      return "EntertainmentBusiness";
    case "Park / walk":
      return "Park";
    default:
      return "TouristAttraction";
  }
}

const FOOD_TYPES = new Set(["Restaurant", "CafeOrCoffeeShop", "BarOrPub", "Bakery"]);

// priceRange is only the budget band (per couple), never a menu price.
const PRICE_RANGE: Record<string, string> = {
  "Under 2,000": "RSD 0-2000",
  "2,000-4,000": "RSD 2000-4000",
  "4,000-7,000": "RSD 4000-7000",
  "7,000+": "RSD 7000+",
};

function postalAddress(address: string): JsonLd {
  // "Cara Lazara 5-7, Beograd 11000" -> street "Cara Lazara 5-7", postal code "11000"
  const [street] = address.split(/,\s*Beograd\b/);
  const postalCode = address.match(/\bBeograd\s+(\d{5})\b/)?.[1];
  return {
    "@type": "PostalAddress",
    streetAddress: street.trim(),
    addressLocality: "Beograd",
    ...(postalCode ? { postalCode } : {}),
    addressCountry: "RS",
  };
}

/** One place, without @context: for embedding in lists. */
function placeNode(place: Place, lang: SiteLang): JsonLd {
  const type = schemaType(place);
  const url = pageUrl(lang, paths.place(place.slug));
  const budgetConfirmed = place.budgetSource === "owners";
  return {
    "@type": type,
    "@id": `${pageUrl("sr", paths.place(place.slug))}#place`,
    name: place.name,
    url,
    address: postalAddress(place.address),
    geo: { "@type": "GeoCoordinates", latitude: place.lat, longitude: place.lng },
    hasMap: place.mapsUrl,
    // Budget facts are published as structured data only when the owners typed their own figure.
    ...(budgetConfirmed && FOOD_TYPES.has(type) && place.budgetBand && PRICE_RANGE[place.budgetBand]
      ? { priceRange: PRICE_RANGE[place.budgetBand] }
      : {}),
    ...(budgetConfirmed && !FOOD_TYPES.has(type) && place.budgetBand === "Free" ? { isAccessibleForFree: true } : {}),
  };
}

/** Structured data for a place page. */
export function placeJsonLd(place: Place, lang: SiteLang): JsonLd {
  return { "@context": "https://schema.org", ...placeNode(place, lang) };
}

/** ItemList of places (home page): each item links to the place page. */
export function placesItemListJsonLd(list: Place[], lang: SiteLang, name?: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    ...(name ? { name } : {}),
    numberOfItems: list.length,
    itemListElement: list.map((place, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: place.name,
      url: pageUrl(lang, paths.place(place.slug)),
    })),
  };
}

/** ItemList for a route page: the stops in walking order, each with its full place data. */
export function routeJsonLd(route: Route, lang: SiteLang): JsonLd {
  const stops = route.stops.flatMap((slug) => getPlace(slug) ?? []);
  const description = route.blurb[lang];
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: route.title[lang],
    url: pageUrl(lang, paths.route(route.slug)),
    ...(description ? { description } : {}),
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: stops.length,
    itemListElement: stops.map((place, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: placeNode(place, lang),
    })),
  };
}

export interface Crumb {
  name: string;
  /** Language-neutral path from `paths.*`; "" is the home page. */
  path: string;
}

/** BreadcrumbList. Pass the trail from the home page to the current page. */
export function breadcrumbJsonLd(crumbs: Crumb[], lang: SiteLang): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: pageUrl(lang, crumb.path),
    })),
  };
}
