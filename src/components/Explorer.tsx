"use client";

import { useMemo, useState } from "react";
import { resultsTitle, stopsLabel, walkLabel, type Dict, type Lang } from "@/lib/i18n";
import { BAND_ORDER, bandLabel, spaceLabel, typeLabel, type Place, type Route } from "@/lib/places";
import { MapView } from "@/components/MapView";
import { PlaceCard } from "@/components/PlaceCard";

function ChipGroup({
  legend,
  options,
  value,
  onChange,
  allLabel,
}: {
  legend: string;
  options: { value: string; label: string }[];
  value: string | null;
  onChange: (v: string | null) => void;
  allLabel: string;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="chips">
        <button type="button" className="chip" aria-pressed={value === null} onClick={() => onChange(null)}>
          {allLabel}
        </button>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className="chip"
            aria-pressed={value === o.value}
            onClick={() => onChange(value === o.value ? null : o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Explorer({ places, routes, lang, dict }: { places: Place[]; routes: Route[]; lang: Lang; dict: Dict }) {
  const [budget, setBudget] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [space, setSpace] = useState<string | null>(null);
  const [area, setArea] = useState<string>("");
  const [selected, setSelected] = useState<string | null>(null);
  const [activeRoute, setActiveRoute] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState<boolean | null>(null); // null = default: collapsed on phones, always open on desktop

  const options = useMemo(() => {
    const bands = BAND_ORDER.filter((b) => places.some((p) => p.budgetBand === b));
    const types = Array.from(new Set(places.map((p) => p.placeType))).sort();
    const spaces = ["Indoor", "Outdoor", "Both"].filter((s) => places.some((p) => p.indoorOutdoor === s));
    const areas = Array.from(new Set(places.map((p) => p.neighborhood))).sort((a, b) => a.localeCompare(b, "sr"));
    return { bands, types, spaces, areas };
  }, [places]);

  // Stable numbering: a place keeps its number whatever the filters hide.
  const numbered = useMemo(() => places.map((p, i) => ({ place: p, no: i + 1 })), [places]);
  const visible = numbered.filter(
    ({ place: p }) =>
      (!budget || p.budgetBand === budget) &&
      (!type || p.placeType === type) &&
      (!space || p.indoorOutdoor === space) &&
      (!area || p.neighborhood === area),
  );
  const visibleSlugs = new Set(visible.map((v) => v.place.slug));

  const route = routes.find((r) => r.slug === activeRoute) ?? null;
  const bySlug = useMemo(() => new Map(numbered.map((n) => [n.place.slug, n])), [numbered]);
  const shown = useMemo(
    () => (route ? route.stops : numbered.filter((n) => visibleSlugs.has(n.place.slug)).map((n) => n.place.slug)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, numbered, budget, type, space, area],
  );

  function openRoute(slug: string | null) {
    setActiveRoute(slug);
    setSelected(null);
    if (slug) document.getElementById("karta")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <section id="mapa" className="wrap" style={{ paddingTop: 32 }}>
        <button
          type="button"
          className="btn small filters-toggle"
          aria-expanded={filtersOpen === true}
          aria-controls="filters"
          onClick={() => setFiltersOpen((o) => !(o ?? false))}
        >
          {dict.filtersLabel}
        </button>
        <form id="filters" className="filters" data-open={filtersOpen === true} aria-label={dict.filtersLabel} onSubmit={(e) => e.preventDefault()}>
          <ChipGroup
            legend={dict.fBudget}
            allLabel={dict.all}
            value={budget}
            onChange={setBudget}
            options={options.bands.map((b) => ({ value: b, label: bandLabel(b, lang) }))}
          />
          <ChipGroup
            legend={dict.fType}
            allLabel={dict.all}
            value={type}
            onChange={setType}
            options={options.types.map((t) => ({ value: t, label: typeLabel(t, lang) }))}
          />
          <ChipGroup
            legend={dict.fSpace}
            allLabel={dict.all}
            value={space}
            onChange={setSpace}
            options={options.spaces.map((s) => ({ value: s, label: spaceLabel(s, lang) }))}
          />
          <div>
            <label className="lbl" htmlFor="area">
              {dict.fArea}
            </label>
            <select id="area" className="select" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">{dict.allCity}</option>
              {options.areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </form>

        <div className="explore">
          <div className="mapbox" id="karta">
            <div className="titlebar">
              <span>{dict.mapTitle}</span>
              <span className="dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            {route && (
              <div className="routebar">
                <span>
                  <strong>{dict.routeLabel}:</strong> {route.title[lang]} · {walkLabel(lang, route.walkMin)}
                </span>
                <button type="button" className="btn small" onClick={() => openRoute(null)}>
                  {dict.clearRoute}
                </button>
              </div>
            )}
            <MapView
              items={numbered}
              shown={shown}
              routeActive={!!route}
              selected={selected}
              onSelect={(slug) => setSelected((cur) => (cur === slug ? null : slug))}
              ariaLabel={dict.mapAria}
              seeCard={dict.seeCard}
            />
            <p className="mapnote">{route ? dict.routeNote : dict.mapNote}</p>
          </div>

          <aside className="results" aria-label={resultsTitle(lang, shown.length)}>
            <h2>{route ? route.title[lang] : resultsTitle(lang, shown.length)}</h2>
            {shown.length === 0 ? (
              <p className="empty">{dict.noResults}</p>
            ) : (
              <ul className="rlist">
                {shown.map((slug) => bySlug.get(slug)).filter((x): x is NonNullable<typeof x> => !!x).map(({ place: p, no }, idx) => (
                  <li key={p.slug}>
                    <button
                      type="button"
                      className="ritem"
                      aria-pressed={p.slug === selected}
                      onClick={() => setSelected(p.slug === selected ? null : p.slug)}
                    >
                      <span className="rno">{route ? idx + 1 : no}</span>
                      <span>
                        <span className="rname">{p.name}</span>
                        <span className="rmeta">
                          {p.neighborhood} · {typeLabel(p.placeType, lang)}
                        </span>
                        {p.budgetBand && <span className="rmeta">{bandLabel(p.budgetBand, lang)}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>

      <section id="rute" className="wrap section">
        <div className="sec-head">
          <div>
            <p className="kicker">{dict.routesKicker}</p>
            <h2>{dict.routesTitle}</h2>
          </div>
          <p>{dict.routesText}</p>
        </div>
        <ul className="routes">
          {routes.map((r) => (
            <li key={r.slug} className="route">
              <h3>{r.title[lang]}</h3>
              <p className="rmeta">
                {stopsLabel(lang, r.stops.length)} · {walkLabel(lang, r.walkMin)}
              </p>
              <ol>
                {r.stops.map((slug) => (
                  <li key={slug}>{bySlug.get(slug)?.place.name}</li>
                ))}
              </ol>
              <button type="button" className="btn small" aria-pressed={activeRoute === r.slug} onClick={() => openRoute(r.slug)}>
                {dict.showRoute}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section id="mesta" className="wrap section">
        <div className="sec-head">
          <div>
            <p className="kicker">{dict.gridKicker}</p>
            <h2>{dict.gridTitle}</h2>
          </div>
          <p>{dict.gridText}</p>
        </div>
        <div className="cards">
          {visible.map(({ place: p, no }) => (
            <PlaceCard key={p.slug} place={p} no={no} lang={lang} dict={dict} />
          ))}
        </div>
      </section>
    </>
  );
}
