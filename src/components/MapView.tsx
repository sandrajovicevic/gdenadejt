"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MLMap, Marker, Popup, StyleSpecification } from "maplibre-gl";
import type { Place } from "@/lib/places";

// OpenFreeMap: free vector tiles, no API key. Attribution is shown in the map note and the map's own control.
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
// Plain backdrop used if the tile style can't be loaded, so pins and routes still work.
const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#fff3e6" } }],
};
const CENTER: [number, number] = [20.4612, 44.8125];

export interface MapPlace {
  place: Place;
  no: number;
}

interface Props {
  items: MapPlace[];
  /** Slugs to show, in order. When a route is active this is the route's stops in walking order. */
  shown: string[];
  routeActive: boolean;
  selected: string | null;
  onSelect: (slug: string | null) => void;
  ariaLabel: string;
  seeCard: string;
}

export function MapView({ items, shown, routeActive, selected, onSelect, ariaLabel, seeCard }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markersRef = useRef<Map<string, { marker: Marker; el: HTMLButtonElement }>>(new Map());
  const popupRef = useRef<Popup | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const syncRef = useRef<() => void>(() => {});
  const onSelectRef = useRef(onSelect);
  const fittedKey = useRef("");

  // Always sees the latest props: re-created after every commit, then triggered by the effect below.
  const sync = () => {
    const map = mapRef.current;
    const ml = mlRef.current;
    if (!map || !ml) return;
    const order = new Map(shown.map((s, i) => [s, i + 1]));
    const bySlug = new Map(items.map((i) => [i.place.slug, i]));

    for (const [slug, { el, marker }] of markersRef.current) {
      const item = bySlug.get(slug);
      const visible = order.has(slug);
      el.style.display = visible ? "" : "none";
      el.classList.toggle("is-selected", slug === selected);
      el.textContent = String(routeActive ? (order.get(slug) ?? "") : (item?.no ?? ""));
      marker.getElement().style.zIndex = slug === selected ? "5" : "1";
    }

    // Route line (straight segments between stops).
    const coords = routeActive
      ? shown.map((s) => bySlug.get(s)?.place).filter((p): p is Place => !!p).map((p) => [p.lng, p.lat])
      : [];
    const src = map.getSource("route") as import("maplibre-gl").GeoJSONSource | undefined;
    src?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: coords },
    });

    // Fit the view when the set of shown places (or the route) changes.
    const key = `${routeActive ? "r" : "f"}:${shown.join(",")}`;
    if (key !== fittedKey.current && shown.length > 0) {
      fittedKey.current = key;
      const b = new ml.LngLatBounds();
      for (const s of shown) {
        const p = bySlug.get(s)?.place;
        if (p) b.extend([p.lng, p.lat]);
      }
      if (!b.isEmpty()) {
        if (shown.length === 1) map.easeTo({ center: b.getCenter(), zoom: 15 });
        else map.fitBounds(b, { padding: 60, maxZoom: 15, duration: 600 });
      }
    }

    // Popup for the selected place.
    popupRef.current?.remove();
    popupRef.current = null;
    const sel = selected ? bySlug.get(selected)?.place : null;
    if (sel && order.has(sel.slug)) {
      const box = document.createElement("div");
      box.className = "pop";
      const name = document.createElement("strong");
      name.textContent = sel.name;
      const meta = document.createElement("span");
      meta.textContent = sel.neighborhood;
      const link = document.createElement("a");
      link.href = `#mesto-${sel.slug}`;
      link.textContent = seeCard;
      box.append(name, meta, link);
      popupRef.current = new ml.Popup({ offset: 38, closeButton: false, maxWidth: "240px" })
        .setLngLat([sel.lng, sel.lat])
        .setDOMContent(box)
        .addTo(map);
    }
  };

  useEffect(() => {
    onSelectRef.current = onSelect;
    syncRef.current = sync;
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let map: MLMap | null = null;
    const markers = markersRef.current;

    import("maplibre-gl").then((ml) => {
      if (cancelled || !containerRef.current) return;
      mlRef.current = ml;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      map = new ml.Map({
        container: containerRef.current,
        style: STYLE_URL,
        center: CENTER,
        zoom: 12,
        attributionControl: { compact: true },
      });
      mapRef.current = map;
      map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");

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
        map.addSource("route", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } } });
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
        syncRef.current();
      });

      for (const { place, no } of items) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "pin";
        el.setAttribute("aria-label", `${no}. ${place.name}`);
        el.textContent = String(no);
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectRef.current(place.slug);
        });
        const marker = new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([place.lng, place.lat]).addTo(map);
        markers.set(place.slug, { marker, el });
      }
      syncRef.current();
    });

    return () => {
      cancelled = true;
      popupRef.current?.remove();
      for (const { marker } of markers.values()) marker.remove();
      markers.clear();
      map?.remove();
      mapRef.current = null;
      fittedKey.current = "";
    };
    // The place list is static for the page's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    syncRef.current();
  }, [shown, routeActive, selected, items, seeCard]);

  return <div ref={containerRef} className="mapgl" role="region" aria-label={ariaLabel} />;
}
