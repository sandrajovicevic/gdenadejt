import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Crumbs";
import { ExternalLink } from "@/components/ExternalLink";
import { Icon, TypeIcon } from "@/components/Icons";
import { MiniMap } from "@/components/MiniMap";
import { PlaceCard } from "@/components/PlaceCard";
import { RouteCard } from "@/components/RouteCard";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, SHOW_LGBT_CLAIM } from "@/lib/config";
import {
  budgetLabel,
  dictionaries,
  fmt,
  formatDate,
  hoodLabel,
  isLang,
  lowerFirst,
  spaceLabel,
  typeKey,
  typeLabel,
  uiDict,
  type Dict,
  type Lang,
} from "@/lib/i18n";
import { mapLabels, mapPin } from "@/lib/mapdata";
import { getPlace, getPublicPlace, hasSponsored, nearbyPlaces, placeSlugs, routeStops, routesForPlace, type Place } from "@/lib/places";
import { photoSrc } from "@/lib/public";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata, placeJsonLd } from "@/lib/seo";
import { SITE_NAME, localePath, paths } from "@/lib/site";

type Params = Promise<{ lang: string; slug: string }>;

// Only the places in the data have pages; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return placeSlugs.map((slug) => ({ slug }));
}

function description(place: Place, dict: Dict): string {
  const vars = { name: place.name, type: lowerFirst(typeLabel(dict, place.placeType)), neighborhood: hoodLabel(dict, place.areaSlug) };
  const text = fmt(dict.seoPlaceDescription, vars);
  // Copy rule: short names get the longer fixed text, so every description lands between 120 and 155 characters.
  return text.length < 120 ? fmt(dict.seoPlaceDescriptionShort, vars) : text;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  const place = getPlace(slug);
  if (!isLang(lang) || !place) return {};
  const dict = dictionaries[lang];
  // The brand suffix is added only while the whole title stays under 60 characters.
  const base = fmt(dict.seoPlaceTitle, { name: place.name });
  const branded = `${base} | ${SITE_NAME}`;
  return pageMetadata({
    lang,
    path: paths.place(slug),
    title: branded.length <= 60 ? branded : base,
    description: description(place, dict),
  });
}

const RESERVATION: Record<NonNullable<Place["reservation"]>, "reservationRequired" | "reservationRecommended" | "reservationNone"> = {
  required: "reservationRequired",
  recommended: "reservationRecommended",
  none: "reservationNone",
};

export default async function PlacePage({ params }: { params: Params }) {
  const { lang: rawLang, slug } = await params;
  const place = getPlace(slug);
  if (!isLang(rawLang) || !place) notFound();
  const lang: Lang = rawLang;
  const dict = dictionaries[lang];
  const ui = uiDict(dict, { sponsored: hasSponsored });
  const pub = getPublicPlace(slug)!;

  const no = pub.no;
  const type = typeLabel(dict, place.placeType);
  const hood = hoodLabel(dict, place.areaSlug);
  const budget = budgetLabel(dict, pub.budgetBand);
  const space = spaceLabel(dict, place.indoorOutdoor);
  const take = place.take[lang];
  const order = place.order[lang];
  const inRoutes = routesForPlace(slug);
  const nearby = nearbyPlaces(slug, 6).filter((n) => !n.place.sponsored).slice(0, 3);
  const home = localePath(lang);

  return (
    <main id="sadrzaj" tabIndex={-1}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            placeJsonLd(place, lang),
            breadcrumbJsonLd(
              [
                { name: dict.navHome, path: paths.home() },
                { name: place.name, path: paths.place(slug) },
              ],
              lang,
            ),
          ]),
        }}
      />

      <section className="place-hero" data-type={typeKey(place.placeType)}>
        <div className="wrap place-hero-in">
          <Crumbs lang={lang} label={dict.breadcrumbLabel} items={[{ name: dict.navHome, to: "" }, { name: dict.navPlaces, to: "#mesta" }, { name: place.name }]} />
          <div>
            <p className="place-kicker">
              <span className="pinbadge" aria-hidden="true">
                {no}
              </span>
              <span className="vh">{fmt(dict.cardNumberLabel, { no })}. </span>
              {type}, {hood}
            </p>
            <h1>{place.name}</h1>
          </div>
          <span className="sticker" aria-hidden="true">
            <TypeIcon type={typeKey(place.placeType)} />
          </span>
        </div>
      </section>

      <div className="wrap place-body">
        <div className="place-main">
          {(place.visited || place.sponsored || (SHOW_LGBT_CLAIM && place.lgbtFriendly === true)) && (
            <p className="stamps">
              {place.sponsored && ui.sponsoredLabel && <span className="pill">{ui.sponsoredLabel}</span>}
              {place.visited && (
                <span className="stamp">
                  <Icon name="check" />
                  {dict.visited}
                </span>
              )}
              {SHOW_LGBT_CLAIM && place.lgbtFriendly === true && ui.lgbtLabel && <span className="stamp">{ui.lgbtLabel}</span>}
            </p>
          )}
          {place.sponsored && ui.sponsoredNote && <p className="fineprint">{ui.sponsoredNote}</p>}

          {place.photo && (
            <figure className="place-photo">
              {/* Owners' own photos from /public/photos. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoSrc(place.photo)} alt={fmt(dict.photoAlt, { name: place.name })} width={1200} height={900} />
              {place.photo.credit && <figcaption>{fmt(dict.photoCredit, { credit: place.photo.credit })}</figcaption>}
            </figure>
          )}

          {take && (
            <section className="take" aria-labelledby="utisak">
              <h2 id="utisak">{dict.take}</h2>
              <p>{take}</p>
            </section>
          )}

          {order && (
            <section className="take take--order" aria-labelledby="naruci">
              <h2 id="naruci">{dict.orderTitle}</h2>
              <p>{order}</p>
            </section>
          )}

          <section aria-labelledby="ukratko">
            <h2 className="t-h3 block-title" id="ukratko">
              {dict.placeFactsTitle}
            </h2>
            <dl className="facts">
              <div>
                <dt>{dict.factAddress}</dt>
                <dd>{place.address}</dd>
              </div>
              <div>
                <dt>{dict.factNeighborhood}</dt>
                <dd>{hood}</dd>
              </div>
              <div>
                <dt>{dict.factType}</dt>
                <dd>{type}</dd>
              </div>
              {budget && (
                <div>
                  <dt>{dict.factBudget}</dt>
                  <dd>{budget}</dd>
                </div>
              )}
              {space && (
                <div>
                  <dt>{dict.factSpace}</dt>
                  <dd>{space}</dd>
                </div>
              )}
              {place.openingHours && (
                <div>
                  <dt>{dict.hours}</dt>
                  <dd>
                    {place.openingHours.text}
                    <span className="fact-note">{fmt(dict.hoursChecked, { date: formatDate(place.openingHours.verified, lang) })}</span>
                  </dd>
                </div>
              )}
              {place.reservation && (
                <div>
                  <dt>{dict.reservationLabel}</dt>
                  <dd>{dict[RESERVATION[place.reservation]]}</dd>
                </div>
              )}
            </dl>
            <p className="fineprint">
              {budget && <>{dict.placeBudgetNote} </>}
              {dict.placeCheckNote}
            </p>
            <p className="fineprint">
              {dict.placeOutdated}{" "}
              {CONTACT_EMAIL ? (
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              ) : (
                <ExternalLink href={INSTAGRAM_URL} hint={dict.newTabHint}>
                  {fmt(dict.igLinkLabel, { handle: INSTAGRAM_HANDLE })}
                </ExternalLink>
              )}
            </p>
          </section>
        </div>

        <aside className="place-side">
          <div className="mapbox mapbox--small">
            <div className="titlebar">
              <span>{hood}</span>
              <span className="dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            <MiniMap
              variant="place"
              pins={[mapPin(pub, lang, ui)]}
              labels={mapLabels(ui, fmt(dict.placeMapAria, { name: place.name }))}
              lang={lang}
            />
            <noscript>
              <p className="map-error">
                {dict.mapNoScript}{" "}
                <ExternalLink href={place.mapsUrl} hint={dict.newTabHint}>
                  {dict.openMap}
                </ExternalLink>
              </p>
            </noscript>
            <p className="mapnote">{dict.mapNote}</p>
          </div>
          <ExternalLink className="btn btn--ghost" href={place.mapsUrl} hint={dict.newTabHint}>
            <Icon name="external" />
            {dict.openMap}
          </ExternalLink>
        </aside>
      </div>

      {inRoutes.length > 0 && (
        <section className="wrap section" aria-labelledby="rute-sa-mestom">
          <div className="sec-head">
            <h2 className="t-h2 t-h2--sm" id="rute-sa-mestom">
              {inRoutes.length === 1 ? dict.placeRoutesTitleOne : dict.placeRoutesTitleOther}
            </h2>
            <p>{dict.placeRoutesText}</p>
          </div>
          <ul className="routes routes--few">
            {inRoutes.map((route) => (
              <li key={route.slug}>
                <RouteCard route={route} stops={routeStops(route)} lang={lang} dict={ui} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {nearby.length > 0 && (
        <section className="wrap section" aria-labelledby="u-blizini">
          <div className="sec-head">
            <h2 className="t-h2 t-h2--sm" id="u-blizini">
              {dict.placeNearbyTitle}
            </h2>
            <p>{dict.placeNearbyText}</p>
          </div>
          <div className="cards">
            {nearby.map(({ place: near, walkMin }) => (
              <PlaceCard key={near.slug} place={near} no={near.no} lang={lang} dict={ui} note={fmt(dict.legLabel, { min: walkMin })} />
            ))}
          </div>
        </section>
      )}

      <p className="wrap back-row">
        <Link className="back" href={`${home}#mesta`}>
          <Icon name="back" />
          {dict.placeBack}
        </Link>
      </p>
    </main>
  );
}
