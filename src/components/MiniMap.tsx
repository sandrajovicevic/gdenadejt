"use client";

import { useState } from "react";
import { MapView, type MapLabels, type MapPin } from "@/components/MapView";

/** The map on place pages (one pin, picture-like) and route pages (numbered stops, popups). */
export function MiniMap({
  pins,
  segments,
  labels,
  lang,
  variant,
}: {
  pins: MapPin[];
  segments?: [number, number][][];
  labels: MapLabels;
  lang: "sr" | "en";
  variant: "place" | "route";
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const shown = pins.map((p) => p.slug);
  if (variant === "place") return <MapView pins={pins} shown={shown} labels={labels} lang={lang} variant="static" />;
  return <MapView pins={pins} shown={shown} routeMode segments={segments} selected={selected} onSelect={setSelected} labels={labels} lang={lang} />;
}
