// Site identity and URL scheme. Pages, sitemap, robots and JSON-LD all build their URLs here,
// so they cannot drift apart. This file must stay free of imports from the data layer.

export const SITE_NAME = "gdenadejt.rs";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gdenadejt.rs").replace(/\/+$/, "");

/** Previews stay out of search engines. Set NEXT_PUBLIC_ALLOW_INDEXING=true at launch (build-time). */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const SITE_LANGS = ["sr", "en"] as const;
export type SiteLang = (typeof SITE_LANGS)[number];
export const DEFAULT_LANG: SiteLang = "sr";

/** URL segments, identical in both languages: /{lang}/mesta/{slug}, /{lang}/rute/{slug}. */
export const PLACES_SEGMENT = "mesta";
export const ROUTES_SEGMENT = "rute";

/** Static content pages: /{lang}/o-nama, /{lang}/kako-biramo, /{lang}/privatnost. */
export const STATIC_PAGES = ["o-nama", "kako-biramo", "privatnost"] as const;
export type StaticPage = (typeof STATIC_PAGES)[number];

export function isStaticPage(value: string): value is StaticPage {
  return (STATIC_PAGES as readonly string[]).includes(value);
}

/**
 * Language-neutral path of a page: "" (home), "/mesta/sentimenti", "/rute/vece-u-kinoteci", "/o-nama".
 * Pass it to localePath / absoluteUrl / languageAlternates / pageMetadata.
 */
export const paths = {
  home: () => "",
  place: (slug: string) => `/${PLACES_SEGMENT}/${slug}`,
  route: (slug: string) => `/${ROUTES_SEGMENT}/${slug}`,
  page: (page: StaticPage) => `/${page}`,
};

function normalise(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "";
}

/** "/sr/mesta/sentimenti": use for <Link href>. */
export function localePath(lang: SiteLang, path = ""): string {
  return `/${lang}${normalise(path)}`;
}

/** Absolute URL of a site-root path such as "/sr/o-nama" or "/sitemap.xml". */
export function absoluteUrl(sitePath = "/"): string {
  return `${SITE_URL}${normalise(sitePath) || "/"}`;
}

/** Absolute URL of a page in one language. */
export function pageUrl(lang: SiteLang, path = ""): string {
  return `${SITE_URL}${localePath(lang, path)}`;
}

/** hreflang map for a page: { sr, en, "x-default" } with absolute URLs. x-default points to Serbian. */
export function languageAlternates(path = ""): Record<SiteLang | "x-default", string> {
  return {
    sr: pageUrl("sr", path),
    en: pageUrl("en", path),
    "x-default": pageUrl(DEFAULT_LANG, path),
  };
}
