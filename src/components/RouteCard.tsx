import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { Icon } from "@/components/Icons";
import { fmt, hoodLabel, routeTitle, tn, typeLabel, type Lang, type UiDict } from "@/lib/i18n";
import { walkingMinutes, type PublicPlace, type Route } from "@/lib/public";
import { localePath, paths } from "@/lib/site";

/** "about 14 min on foot" and the number of stops; for a route with no honest walking time, the river sentence instead. */
export function RouteMeta({ route, lang, dict }: { route: Route; lang: Lang; dict: UiDict }) {
  return (
    <>
      <p className="route-meta">
        {route.walkMin !== null && (
          <span>
            <Icon name="walk" />
            {fmt(dict.walkLabel, { min: route.walkMin })}
          </span>
        )}
        <span>{tn(dict, lang, "stopsLabel", route.stops.length)}</span>
      </p>
      {route.walkMin === null && <p className="route-river">{dict.routeNoWalkTime}</p>}
    </>
  );
}

/** The stops in walking order with the rough minutes between them. `large` is the route page version. */
export function Stops({
  route,
  stops,
  lang,
  dict,
  large = false,
}: {
  route: Route;
  stops: PublicPlace[];
  lang: Lang;
  dict: UiDict;
  large?: boolean;
}) {
  return (
    <ol className={large ? "stops stops--lg" : "stops"}>
      {stops.map((place, i) => {
        const leg = i < stops.length - 1 ? (route.legsM[i] ?? null) : null;
        const href = localePath(lang, paths.place(place.slug));
        return (
          <li key={place.slug} className="stop">
            <span className="stop-no" aria-hidden="true">
              {i + 1}
            </span>
            <span className="stop-main">
              {large && <span className="vh">{fmt(dict.routeStopLabel, { n: i + 1 })}: </span>}
              <Link className="stop-name" href={href}>
                {place.name}
              </Link>
              <span className="stop-type">
                {typeLabel(dict, place.placeType)}
                {large && `, ${hoodLabel(dict, place.areaSlug)}`}
              </span>
              {large && (
                <span className="stop-links">
                  <Link className="textlink" href={href}>
                    {dict.routePlaceLink}
                    <span className="vh">: {place.name}</span>
                  </Link>
                  <ExternalLink className="textlink" href={place.mapsUrl} hint={dict.newTabHint}>
                    {dict.openMap}
                    <span className="vh">: {place.name}</span>
                  </ExternalLink>
                </span>
              )}
            </span>
            {leg !== null && (
              <span className="stop-leg">
                <Icon name="walk" />
                {fmt(dict.legLabel, { min: walkingMinutes(leg) })}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** A route as a mini itinerary. The "show on map" button appears only where a map can show it (home page). */
export function RouteCard({
  route,
  stops,
  lang,
  dict,
  active = false,
  onShow,
}: {
  route: Route;
  stops: PublicPlace[];
  lang: Lang;
  dict: UiDict;
  active?: boolean;
  onShow?: (slug: string) => void;
}) {
  const href = localePath(lang, paths.route(route.slug));
  return (
    <article className="route-card">
      <div className="route-head">
        <span className="route-no">
          {dict.routeLabel} {route.no}
        </span>
        <h3>
          <Link href={href}>{routeTitle(route, lang)}</Link>
        </h3>
        <RouteMeta route={route} lang={lang} dict={dict} />
      </div>
      <Stops route={route} stops={stops} lang={lang} dict={dict} />
      <div className="route-foot">
        {onShow && (
          <button type="button" className="btn btn--sm route-show" aria-pressed={active} onClick={() => onShow(route.slug)}>
            {dict.showRoute}
          </button>
        )}
        <Link className="textlink" href={href}>
          {dict.routeOpenPage}
          <span className="vh">: {routeTitle(route, lang)}</span>
        </Link>
      </div>
    </article>
  );
}
