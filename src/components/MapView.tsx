"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Supercluster from "supercluster";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MLMap, Marker, Popup, StyleSpecification } from "maplibre-gl";
import { Icon, TypeIcon } from "@/components/Icons";
import type { TypeKey } from "@/lib/i18n";

// OpenFreeMap: free vector tiles, no API key. Attribution is shown in the map note and the map's own control.
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
// Plain backdrop used if the tile style can't be loaded, so pins and routes still work.
const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#fff3e6" } }],
};
const CENTER: [number, number] = [20.4612, 44.8125];
const CITY_ZOOM = 12;
// Clustering stops above this zoom: from zoom 14 every place has its own pin.
const CLUSTER_MAX_ZOOM = 13;
const CLUSTER_RADIUS = 34;
// First view of a long list: fit the dense core (places within this distance of the median centre) so the
// old town is not squashed into one bubble by the two or three places far out. Outliers stay reachable by zooming out.
const CORE_METRES = 1700;
const CORE_MIN_PLACES = 15;
const CORE_MAX_ZOOM = 14.5;
// Room the popup needs around the pin so it never sits outside the map: it opens above the pin.
const POPUP_SIDE = 130;
const POPUP_TOP = 196;
const POPUP_BOTTOM = 30;
const PLACE_ZOOM = 15.2;
const FIT_PADDING = { top: 70, bottom: 30, left: 40, right: 40 };
const ROUTE_PADDING = { top: 90, bottom: 40, left: 50, right: 50 };

/** What the map needs to know about a place. Plain data, so server pages can pass it down. */
export interface MapPin {
  slug: string;
  /** The place's stable number (shown on the pin outside route mode). */
  no: number;
  name: string;
  lat: number;
  lng: number;
  type: TypeKey;
  typeLabel: string;
  /** Second line of the popup: neighbourhood and rough budget. */
  meta: string;
  /** Link to the place page. */
  href: string;
}

export interface MapLabels {
  aria: string;
  seePlace: string;
  close: string;
  /** Cluster button names with {n}: [one, few, other]. */
  cluster: [string, string, string];
  error: string;
  zoomIn: string;
  zoomOut: string;
  gestureDesktop: string;
  gestureMac: string;
  gestureMobile: string;
}

interface Props {
  pins: MapPin[];
  /** Slugs to show, in order. In route mode this is the route's stops in walking order. */
  shown: string[];
  /** Route mode: no clustering, stops numbered 1..n. */
  routeMode?: boolean;
  /** Straight segments to draw between stops ([lng, lat] pairs). Legs without an honest estimate are left out. */
  segments?: [number, number][][];
  selected?: string | null;
  onSelect?: (slug: string | null) => void;
  labels: MapLabels;
  lang: "sr" | "en";
  /** "static": one picture-like map without controls, popups or focusable pins (place page). */
  variant?: "interactive" | "static";
}

type PointProps = { slug: string };

function metresBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dy = (a.lat - b.lat) * 111_320;
  const dx = (a.lng - b.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(dx, dy);
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function pluralIndex(lang: "sr" | "en", n: number): 0 | 1 | 2 {
  if (lang === "en") return n === 1 ? 0 : 2;
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return 0;
  if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return 1;
  return 2;
}

export function MapView({
  pins,
  shown,
  routeMode = false,
  segments,
  selected = null,
  onSelect,
  labels,
  lang,
  variant = "interactive",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const markersRef = useRef<Map<string, { marker: Marker; el: HTMLElement }>>(new Map());
  const indexRef = useRef<Supercluster<PointProps> | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const dataKey = useRef("");
  const focusPopup = useRef(false);
  const [popupNode, setPopupNode] = useState<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const isStatic = variant === "static";
  const bySlug = new Map(pins.map((p) => [p.slug, p]));
  const selectedPin = selected && shown.includes(selected) ? (bySlug.get(selected) ?? null) : null;

  // Latest props for the map's own event handlers, which are registered once.
  const live = useRef({ pins, shown, routeMode, segments, selected, onSelect, labels, lang });
  useEffect(() => {
    live.current = { pins, shown, routeMode, segments, selected, onSelect, labels, lang };
  });

  /** Creates, keeps or removes the HTML markers for what is on screen now. */
  const renderMarkers = useRef(() => {});
  /** Moves the camera so that everything shown is in view. */
  const fit = useRef((duration: number) => void duration);
  /** True once the visitor has moved the map: after that a resize no longer re-fits the view. */
  const userMoved = useRef(false);
  /** Reacts to a new set of places, a new route or a new selection. */
  const sync = useRef(() => {});
  /** The selection the camera last reacted to. */
  const lastSelected = useRef<string | null>(null);

  useEffect(() => {
    renderMarkers.current = () => {
      const map = mapRef.current;
      const ml = mlRef.current;
      if (!map || !ml) return;
      const { pins, shown, routeMode, selected, onSelect } = live.current;
      const pinBySlug = new Map(pins.map((p) => [p.slug, p]));
      const wanted = new Map<string, () => { marker: Marker; el: HTMLElement }>();

      const addPin = (slug: string, text: number, stop: boolean) => {
        const pin = pinBySlug.get(slug);
        if (!pin) return;
        wanted.set(`p:${slug}:${text}:${stop ? "s" : "n"}`, () => {
          const el = document.createElement(isStatic ? "div" : "button");
          if (el instanceof HTMLButtonElement) {
            el.type = "button";
            el.setAttribute("aria-label", `${text}. ${pin.name}`);
            el.addEventListener("click", (event) => {
              event.stopPropagation();
              // Keyboard activation (detail 0) moves focus into the popup; a pointer click leaves it alone.
              focusPopup.current = event.detail === 0;
              // The map cancels mousedown, so a clicked pin would not get focus (and Escape would not reach it).
              el.focus({ preventScroll: true });
              live.current.onSelect?.(live.current.selected === slug ? null : slug);
            });
          } else {
            el.setAttribute("aria-hidden", "true");
            el.tabIndex = -1;
          }
          el.className = stop ? "pin pin--stop" : "pin";
          el.dataset.slug = slug;
          const inner = document.createElement("span");
          inner.className = "pin-in";
          const body = document.createElement("span");
          body.className = "pin-body";
          const no = document.createElement("span");
          no.className = "pin-no";
          no.textContent = String(text);
          inner.append(body, no);
          el.append(inner);
          // The teardrop's tip is the bottom centre of the 44px box.
          const marker = new ml.Marker({ element: el, anchor: "bottom", offset: [0, 1] }).setLngLat([pin.lng, pin.lat]).addTo(map);
          return { marker, el };
        });
      };

      if (routeMode || isStatic) {
        shown.forEach((slug, i) => addPin(slug, routeMode ? i + 1 : (pinBySlug.get(slug)?.no ?? i + 1), routeMode));
      } else if (indexRef.current) {
        const b = map.getBounds();
        const padLng = (b.getEast() - b.getWest()) * 0.1;
        const padLat = (b.getNorth() - b.getSouth()) * 0.1;
        const zoom = Math.floor(map.getZoom());
        const index = indexRef.current;
        const found = index.getClusters([b.getWest() - padLng, b.getSouth() - padLat, b.getEast() + padLng, b.getNorth() + padLat], zoom);
        for (const feature of found) {
          const [lng, lat] = feature.geometry.coordinates;
          const props = feature.properties;
          if ("cluster" in props && props.cluster) {
            const id = props.cluster_id;
            const count = props.point_count;
            wanted.set(`c:${zoom}:${id}:${count}`, () => {
              const el = document.createElement("button");
              el.type = "button";
              el.className = "cluster";
              el.dataset.size = count >= 13 ? "l" : count >= 6 ? "m" : "s";
              el.textContent = String(count);
              el.setAttribute("aria-label", live.current.labels.cluster[pluralIndex(live.current.lang, count)].replace("{n}", String(count)));
              el.addEventListener("click", (event) => {
                event.stopPropagation();
                userMoved.current = true;
                const target = Math.min(index.getClusterExpansionZoom(id), CLUSTER_MAX_ZOOM + 1);
                map.easeTo({ center: [lng, lat], zoom: target + 0.3, duration: reducedMotion() ? 0 : 500 });
                // The bubble disappears when the map zooms in: keep keyboard users on the map.
                if (event.detail === 0) map.getCanvas().focus({ preventScroll: true });
              });
              const marker = new ml.Marker({ element: el, anchor: "center" }).setLngLat([lng, lat]).addTo(map);
              return { marker, el };
            });
          } else {
            const slug = (props as PointProps).slug;
            addPin(slug, pinBySlug.get(slug)?.no ?? 0, false);
          }
        }
      }

      for (const [key, entry] of markersRef.current) {
        if (!wanted.has(key)) {
          entry.marker.remove();
          markersRef.current.delete(key);
        }
      }
      for (const [key, create] of wanted) {
        if (!markersRef.current.has(key)) markersRef.current.set(key, create());
      }
      for (const { el } of markersRef.current.values()) {
        const isSelected = !!el.dataset.slug && el.dataset.slug === selected;
        el.classList.toggle("is-selected", isSelected);
        if (el instanceof HTMLButtonElement && el.dataset.slug && onSelect) el.setAttribute("aria-pressed", String(isSelected));
      }
    };

    fit.current = (duration: number) => {
      const map = mapRef.current;
      const ml = mlRef.current;
      if (!map || !ml) return;
      const { pins, shown, routeMode } = live.current;
      const pinBySlug = new Map(pins.map((p) => [p.slug, p]));
      const shownPins = shown.flatMap((slug) => pinBySlug.get(slug) ?? []);
      if (shownPins.length === 0) {
        map.easeTo({ center: CENTER, zoom: CITY_ZOOM, duration });
      } else if (shownPins.length === 1) {
        map.easeTo({ center: [shownPins[0].lng, shownPins[0].lat], zoom: isStatic ? 15.5 : 15, duration });
      } else {
        const bounds = new ml.LngLatBounds();
        let maxZoom = 15.5;
        let fitted = shownPins;
        if (!routeMode && !isStatic && shownPins.length >= CORE_MIN_PLACES) {
          const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
          const mid = { lat: median(shownPins.map((p) => p.lat)), lng: median(shownPins.map((p) => p.lng)) };
          const core = shownPins.filter((p) => metresBetween(mid, p) <= CORE_METRES);
          if (core.length >= 2) {
            fitted = core;
            maxZoom = CORE_MAX_ZOOM;
          }
        }
        for (const p of fitted) bounds.extend([p.lng, p.lat]);
        map.fitBounds(bounds, { padding: routeMode ? ROUTE_PADDING : FIT_PADDING, maxZoom, duration });
      }
    };

    sync.current = () => {
      const map = mapRef.current;
      const ml = mlRef.current;
      if (!map || !ml) return;
      const { pins, shown, routeMode, segments, selected } = live.current;
      const pinBySlug = new Map(pins.map((p) => [p.slug, p]));
      const shownPins = shown.flatMap((slug) => pinBySlug.get(slug) ?? []);
      const duration = reducedMotion() ? 0 : 600;

      // New set of places: rebuild the cluster index and fit the view.
      const key = `${routeMode ? "r" : "f"}:${shown.join(",")}`;
      if (key !== dataKey.current) {
        const first = dataKey.current === "";
        dataKey.current = key;
        const index = new Supercluster<PointProps>({ radius: CLUSTER_RADIUS, maxZoom: CLUSTER_MAX_ZOOM });
        index.load(
          shownPins.map((p) => ({
            type: "Feature" as const,
            properties: { slug: p.slug },
            geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] },
          })),
        );
        indexRef.current = index;
        userMoved.current = false;
        fit.current(first ? 0 : duration);
      }

      // Route line. The source exists once a style has loaded (also the fallback style).
      const source = map.getSource("route") as GeoJSONSource | undefined;
      source?.setData({
        type: "Feature",
        properties: {},
        geometry: { type: "MultiLineString", coordinates: routeMode ? (segments ?? []) : [] },
      });

      // A newly selected place always ends up on screen, with room for its popup:
      // inside a cluster -> zoom in until it has its own pin; outside the view or too close to an edge -> move the map.
      const sel = selected ? pinBySlug.get(selected) : null;
      if (selected !== lastSelected.current) {
        lastSelected.current = selected;
        if (sel && shown.includes(sel.slug) && !isStatic) {
          const box = map.getContainer().getBoundingClientRect();
          const padSide = Math.min(POPUP_SIDE, box.width / 2 - 1);
          const padTop = Math.min(POPUP_TOP, box.height - POPUP_BOTTOM - 40);
          const clustered =
            !routeMode &&
            !(indexRef.current?.getClusters([-180, -85, 180, 85], Math.floor(map.getZoom())) ?? []).some(
              (f) => !("cluster" in f.properties) && f.properties.slug === sel.slug,
            );
          const point = map.project([sel.lng, sel.lat]);
          const inside = point.x >= 0 && point.x <= box.width && point.y >= 0 && point.y <= box.height;
          if (clustered) {
            userMoved.current = true;
            map.easeTo({ center: [sel.lng, sel.lat], zoom: PLACE_ZOOM, padding: { top: padTop, bottom: 0, left: 0, right: 0 }, duration });
          } else if (!inside) {
            userMoved.current = true;
            map.easeTo({ center: [sel.lng, sel.lat], padding: { top: padTop, bottom: 0, left: 0, right: 0 }, duration });
          } else {
            const dx = point.x < padSide ? point.x - padSide : point.x > box.width - padSide ? point.x - (box.width - padSide) : 0;
            const dy = point.y < padTop ? point.y - padTop : point.y > box.height - POPUP_BOTTOM ? point.y - (box.height - POPUP_BOTTOM) : 0;
            if (dx !== 0 || dy !== 0) {
              userMoved.current = true;
              map.panBy([dx, dy], { duration });
            }
          }
        }
      }

      renderMarkers.current();
    };
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let map: MLMap | null = null;
    let onKeyDown: ((event: KeyboardEvent) => void) | null = null;
    const markers = markersRef.current;

    import("maplibre-gl")
      .then((ml) => {
        if (cancelled || !containerRef.current) return;
        mlRef.current = ml;
        ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        const l = live.current.labels;
        map = new ml.Map({
          container: containerRef.current,
          style: STYLE_URL,
          center: CENTER,
          zoom: CITY_ZOOM,
          attributionControl: { compact: true },
          interactive: !isStatic,
          // One finger scrolls the page, two fingers (or Ctrl + wheel) move the map.
          cooperativeGestures: !isStatic,
          locale: {
            "NavigationControl.ZoomIn": l.zoomIn,
            "NavigationControl.ZoomOut": l.zoomOut,
            "CooperativeGesturesHandler.WindowsHelpText": l.gestureDesktop,
            "CooperativeGesturesHandler.MacHelpText": l.gestureMac,
            "CooperativeGesturesHandler.MobileHelpText": l.gestureMobile,
            "Map.Title": l.aria,
          },
        });
        mapRef.current = map;
        if (!isStatic) map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");

        let styleLoaded = false;
        map.on("error", () => {
          // Only react to a failed style; tile errors later are ignored.
          if (!styleLoaded && map) {
            styleLoaded = true;
            map.setStyle(FALLBACK_STYLE);
          }
        });
        map.on("style.load", () => {
          styleLoaded = true;
          if (!map || map.getSource("route")) return;
          map.addSource("route", {
            type: "geojson",
            data: { type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: [] } },
          });
          // The plum casing keeps the turquoise dashes readable on any background.
          map.addLayer({
            id: "route-casing",
            type: "line",
            source: "route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": "#3b1a33", "line-width": 8 },
          });
          map.addLayer({
            id: "route-line",
            type: "line",
            source: "route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": "#3dd6c6", "line-width": 4, "line-dasharray": [1.5, 1.5] },
          });
          sync.current();
        });
        map.on("move", (event) => {
          // originalEvent is only set for moves the visitor made (drag, wheel, pinch, keyboard, zoom buttons).
          if ("originalEvent" in event && event.originalEvent) userMoved.current = true;
          renderMarkers.current();
        });
        map.on("resize", () => {
          if (!userMoved.current && !live.current.selected) fit.current(0);
        });
        map.on("click", (event) => {
          // A click on the bare map closes the popup. Clicks on pins never reach this (stopPropagation).
          if (map && event.originalEvent.target === map.getCanvas()) live.current.onSelect?.(null);
        });

        if (!isStatic) {
          // Escape closes the popup from anywhere on the page. If focus is on the map, it goes back to the pin.
          // A native listener, because the pins and the popup are MapLibre's DOM nodes, not React's.
          onKeyDown = (event: KeyboardEvent) => {
            const slug = live.current.selected;
            if (event.key !== "Escape" || !slug) return;
            const inMap = !!containerRef.current?.contains(document.activeElement);
            live.current.onSelect?.(null);
            if (inMap) containerRef.current?.querySelector<HTMLElement>(`.pin[data-slug="${CSS.escape(slug)}"]`)?.focus({ preventScroll: true });
          };
          document.addEventListener("keydown", onKeyDown);
          const node = document.createElement("div");
          popupRef.current = new ml.Popup({ offset: 40, anchor: "bottom", closeButton: false, closeOnClick: false, maxWidth: "none", focusAfterOpen: false }).setDOMContent(node);
          setPopupNode(node);
        }
        sync.current();
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (onKeyDown) document.removeEventListener("keydown", onKeyDown);
      popupRef.current?.remove();
      popupRef.current = null;
      for (const { marker } of markers.values()) marker.remove();
      markers.clear();
      map?.remove();
      mapRef.current = null;
      dataKey.current = "";
      lastSelected.current = null;
    };
    // The map is created once; later changes arrive through `live`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shownKey = shown.join(",");
  const segmentKey = JSON.stringify(segments ?? []);
  useEffect(() => {
    sync.current();
  }, [shownKey, segmentKey, routeMode, selected, pins]);

  // Popup follows the selection.
  useEffect(() => {
    const popup = popupRef.current;
    const map = mapRef.current;
    if (!popup || !map || !ready) return;
    if (selectedPin) {
      popup.setLngLat([selectedPin.lng, selectedPin.lat]);
      if (!popup.isOpen()) popup.addTo(map);
      if (focusPopup.current) {
        focusPopup.current = false;
        popup.getElement()?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      }
    } else if (popup.isOpen()) {
      popup.remove();
    }
  }, [selectedPin, ready, popupNode]);

  return (
    <div className="mapgl-wrap">
      <div
        ref={containerRef}
        className={isStatic ? "mapgl mapgl--static" : "mapgl"}
        // The interactive map is named by MapLibre's own canvas (role region, label from the "Map.Title" locale entry);
        // naming the container as well would repeat the same landmark.
        role={isStatic ? "img" : undefined}
        aria-label={isStatic ? labels.aria : undefined}
      />
      {failed && <p className="map-error">{labels.error}</p>}
      {popupNode &&
        selectedPin &&
        createPortal(
          <div className="pop">
            <span className="pop-type">
              <TypeIcon type={selectedPin.type} />
              {selectedPin.typeLabel}
            </span>
            <strong className="pop-name">{selectedPin.name}</strong>
            {selectedPin.meta && <span className="pop-meta">{selectedPin.meta}</span>}
            <Link href={selectedPin.href}>{labels.seePlace}</Link>
            <button type="button" className="pop-close" aria-label={labels.close} onClick={() => onSelect?.(null)}>
              <Icon name="close" />
            </button>
          </div>,
          popupNode,
        )}
    </div>
  );
}
