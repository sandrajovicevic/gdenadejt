import type { MapLabels, MapPin } from "@/components/MapView";
import { budgetLabel, hoodLabel, typeKey, typeLabel, type Lang, type UiDict } from "@/lib/i18n";
import type { PublicPlace, Route } from "@/lib/public";
import { localePath, paths } from "@/lib/site";

// Plain data for the map component, built from places and the dictionary (works on the server and in the browser).

export function mapPin(place: PublicPlace, lang: Lang, dict: UiDict): MapPin {
  const budget = budgetLabel(dict, place.budgetBand);
  return {
    slug: place.slug,
    no: place.no,
    name: place.name,
    lat: place.lat,
    lng: place.lng,
    type: typeKey(place.placeType),
    typeLabel: typeLabel(dict, place.placeType),
    meta: [hoodLabel(dict, place.areaSlug), budget].filter(Boolean).join(", "),
    href: localePath(lang, paths.place(place.slug)),
  };
}

export function mapLabels(dict: UiDict, aria: string): MapLabels {
  return {
    aria,
    seePlace: dict.seeCard,
    close: dict.close,
    cluster: [dict.clusterLabelOne, dict.clusterLabelFew, dict.clusterLabelOther],
    error: dict.mapError,
    zoomIn: dict.mapZoomIn,
    zoomOut: dict.mapZoomOut,
    gestureDesktop: dict.mapGestureDesktop,
    gestureMac: dict.mapGestureMac,
    gestureMobile: dict.mapGestureMobile,
  };
}

/**
 * Straight segments between consecutive stops. A leg with no honest walking estimate (the two stops are on
 * opposite river banks) gets no line at all: the page says so in words instead.
 */
export function routeSegments(route: Route, stops: PublicPlace[]): [number, number][][] {
  const segments: [number, number][][] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    if (route.legsM[i] == null) continue;
    segments.push([
      [stops[i].lng, stops[i].lat],
      [stops[i + 1].lng, stops[i + 1].lat],
    ]);
  }
  return segments;
}
