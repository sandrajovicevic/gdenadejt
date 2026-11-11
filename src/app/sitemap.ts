import type { MetadataRoute } from "next";
import { placeSlugs, routeSlugs } from "@/lib/places";
import { SITE_LANGS, STATIC_PAGES, languageAlternates, pageUrl, paths } from "@/lib/site";

// Every public URL in both languages, each with its hreflang alternates.
// URLs come from lib/site, the same helpers the pages use.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: paths.home(), priority: 1 },
    ...routeSlugs.map((slug) => ({ path: paths.route(slug), priority: 0.8 })),
    ...placeSlugs.map((slug) => ({ path: paths.place(slug), priority: 0.7 })),
    ...STATIC_PAGES.map((page) => ({ path: paths.page(page), priority: 0.3 })),
  ];
  return pages.flatMap(({ path, priority }) =>
    SITE_LANGS.map((lang) => ({
      url: pageUrl(lang, path),
      priority,
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
