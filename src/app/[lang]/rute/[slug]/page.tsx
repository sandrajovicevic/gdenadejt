import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Crumbs";
import { Icon } from "@/components/Icons";
import { MiniMap } from "@/components/MiniMap";
import { RouteCard, RouteMeta, Stops } from "@/components/RouteCard";
import { dictionaries, fmt, isLang, routeTitle, uiDict, type Dict, type Lang } from "@/lib/i18n";
import { mapLabels, mapPin, routeSegments } from "@/lib/mapdata";
import { hasSponsored, routeSlugs, routeStops, routes, type Route } from "@/lib/places";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata, routeJsonLd } from "@/lib/seo";
import { localePath, paths } from "@/lib/site";

type Params = Promise<{ lang: string; slug: string }>;

// Only the routes in the data have pages (the old "ruta-N" addresses were never public).
export const dynamicParams = false;

export function generateStaticParams() {
  return routeSlugs.map((slug) => ({ slug }));
}

const findRoute = (slug: string) => routes.find((r) => r.slug === slug);

function description(route: Route, dict: Dict): string {
  const stops = routeStops(route)
    .map((p) => p.name)
    .join(", ");
  // A route whose stops are on opposite river banks must not be described as "all on foot".
  if (route.walkMin === null) return fmt(dict.seoRouteDescriptionRiver, { stops });
  const text = fmt(dict.seoRouteDescription, { stops });
  return text.length < 120 ? fmt(dict.seoRouteDescriptionShort, { stops }) : text;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  const route = findRoute(slug);
  if (!isLang(lang) || !route) return {};
  const dict = dictionaries[lang];
  return pageMetadata({
    lang,
    path: paths.route(slug),
    title: fmt(dict.seoRouteTitle, { title: routeTitle(route, lang) }),
    description: description(route, dict),
  });
}

export default async function RoutePage({ params }: { params: Params }) {
  const { lang: rawLang, slug } = await params;
  const route = findRoute(slug);
  if (!isLang(rawLang) || !route) notFound();
  const lang: Lang = rawLang;
  const dict = dictionaries[lang];
  const ui = uiDict(dict, { sponsored: hasSponsored });

  const title = routeTitle(route, lang);
  const stops = routeStops(route);
  const blurb = route.blurb[lang];
  const home = localePath(lang);
  const at = routes.indexOf(route);
  const others = [1, 2, 3].map((step) => routes[(at + step) % routes.length]).filter((r) => r.slug !== route.slug);

  return (
    <main id="sadrzaj" tabIndex={-1}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            routeJsonLd(route, lang),
            breadcrumbJsonLd(
              [
                { name: dict.navHome, path: paths.home() },
                { name: title, path: paths.route(slug) },
              ],
              lang,
            ),
          ]),
        }}
      />

      <section className="place-hero place-hero--route">
        <div className="wrap place-hero-in">
          <Crumbs lang={lang} label={dict.breadcrumbLabel} items={[{ name: dict.navHome, to: "" }, { name: dict.navRoutes, to: "#rute" }, { name: title }]} />
          <div className="route-hero-text">
            <p>
              <span className="route-no">
                {dict.routeLabel} {route.no}
              </span>
            </p>
            <h1>{title}</h1>
            <RouteMeta route={route} lang={lang} dict={ui} />
            {blurb && <p className="t-lead">{blurb}</p>}
          </div>
        </div>
      </section>

      <div className="wrap route-body">
        <section className="route-list" aria-labelledby="stanice">
          <h2 className="t-h3 block-title" id="stanice">
            {dict.routeStopsTitle}
          </h2>
          <Stops route={route} stops={stops} lang={lang} dict={ui} large />
        </section>

        <aside className="route-map">
          <div className="mapbox mapbox--route">
            <div className="titlebar">
              <span>{dict.mapTitle}</span>
              <span className="dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            <MiniMap
              variant="route"
              pins={stops.map((p) => mapPin(p, lang, ui))}
              segments={routeSegments(route, stops)}
              labels={mapLabels(ui, fmt(dict.routeMapAria, { title }))}
              lang={lang}
            />
            <noscript>
              <p className="map-error">{dict.mapNoScriptRoute}</p>
            </noscript>
            <p className="mapnote">
              {route.walkMin !== null && <>{dict.routeNote} </>}
              {dict.mapNote}
            </p>
          </div>
        </aside>
      </div>

      <section className="wrap section" aria-labelledby="jos-ruta">
        <div className="sec-head">
          <h2 className="t-h2 t-h2--sm" id="jos-ruta">
            {dict.routeOtherTitle}
          </h2>
        </div>
        <ul className="routes routes--few">
          {others.map((other) => (
            <li key={other.slug}>
              <RouteCard route={other} stops={routeStops(other)} lang={lang} dict={ui} />
            </li>
          ))}
        </ul>
      </section>

      <p className="wrap back-row">
        <Link className="back" href={`${home}#rute`}>
          <Icon name="back" />
          {dict.routeBack}
        </Link>
      </p>
    </main>
  );
}
