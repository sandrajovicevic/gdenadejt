"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Icon, TypeIcon } from "@/components/Icons";
import { MapView } from "@/components/MapView";
import { PlaceCard } from "@/components/PlaceCard";
import { RouteCard } from "@/components/RouteCard";
import { budgetLabel, fmt, hoodLabel, routeTitle, spaceLabel, tn, typeKey, typeLabel, type Lang, type UiDict } from "@/lib/i18n";
import { mapLabels, mapPin, routeSegments } from "@/lib/mapdata";
import { BAND_ORDER, type AreaSlug, type PublicPlace as Place, type Route } from "@/lib/public";
import { localePath, paths } from "@/lib/site";

const PAGE_SIZE = 9;
// "Indoors" matches Indoor and Both, "Outdoors" matches Outdoor and Both: a place with a garden and an indoor room is in both.
const SPACE_ORDER = ["Indoor", "Outdoor"];
const matchesSpace = (p: Place, space: string) => p.indoorOutdoor === space || p.indoorOutdoor === "Both";

interface Filters {
  type: string | null;
  budget: string | null;
  space: string | null;
  area: AreaSlug | null;
}
const NO_FILTERS: Filters = { type: null, budget: null, space: null, area: null };

function ChipGroup({
  label,
  className,
  options,
  value,
  onChange,
}: {
  label: string;
  className?: string;
  options: { value: string; label: string; icon?: React.ReactNode }[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const id = useId();
  return (
    <div className={className ? `fgroup ${className}` : "fgroup"} role="group" aria-labelledby={id}>
      <span className="fgroup-label" id={id}>
        {label}
      </span>
      <ul className="chips">
        {options.map((o) => (
          <li key={o.value}>
            <button type="button" className="chip" aria-pressed={value === o.value} onClick={() => onChange(value === o.value ? null : o.value)}>
              {o.icon}
              {o.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The places and routes arrive as props from the server page, already trimmed to what the browser may see.
// Sponsored places never mix with the owners' picks: the page does not pass them in.
export function Explorer({ lang, dict, places, routes }: { lang: Lang; dict: UiDict; places: Place[]; routes: Route[] }) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeRoute, setActiveRoute] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const focusCard = useRef<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const areaId = useId();
  const panelId = useId();

  const options = useMemo(() => {
    const count = (pick: (p: Place) => string | null) => {
      const counts = new Map<string, number>();
      for (const p of places) {
        const key = pick(p);
        if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      return counts;
    };
    const typeCounts = count((p) => p.placeType);
    // Most common type first, as the list is mostly restaurants and bars.
    const types = [...typeCounts.keys()].sort((a, b) => (typeCounts.get(b) ?? 0) - (typeCounts.get(a) ?? 0));
    // The budget group exists only once at least one place has a figure the owners typed.
    const bands = BAND_ORDER.filter((b) => places.some((p) => p.budgetBand === b));
    const spaces = SPACE_ORDER.filter((s) => places.some((p) => matchesSpace(p, s)));
    const areas = [...new Set(places.map((p) => p.areaSlug))]
      .map((slug) => ({ slug, label: hoodLabel(dict, slug) }))
      .sort((a, b) => a.label.localeCompare(b.label, lang));
    return { types, bands, spaces, areas };
  }, [dict, lang, places]);

  // Stable numbering: a place keeps its number whatever the filters hide.
  const numbered = useMemo(() => places.map((place) => ({ place, no: place.no })), [places]);
  const bySlug = useMemo(() => new Map(numbered.map((n) => [n.place.slug, n])), [numbered]);
  const pins = useMemo(() => places.map((p) => mapPin(p, lang, dict)), [lang, dict, places]);
  const labels = useMemo(() => mapLabels(dict, dict.mapAria), [dict]);

  const visible = useMemo(
    () =>
      numbered.filter(
        ({ place: p }) =>
          (!filters.type || p.placeType === filters.type) &&
          (!filters.budget || p.budgetBand === filters.budget) &&
          (!filters.space || matchesSpace(p, filters.space)) &&
          (!filters.area || p.areaSlug === filters.area),
      ),
    [numbered, filters],
  );

  const route = routes.find((r) => r.slug === activeRoute) ?? null;
  const routePlaces = useMemo(() => (route ? route.stops.flatMap((slug) => bySlug.get(slug)?.place ?? []) : []), [route, bySlug]);
  const shown = useMemo(() => (route ? routePlaces.map((p) => p.slug) : visible.map((v) => v.place.slug)), [route, routePlaces, visible]);
  const segments = useMemo(() => (route ? routeSegments(route, routePlaces) : undefined), [route, routePlaces]);

  const active = [
    filters.type && { key: "type" as const, label: typeLabel(dict, filters.type) },
    filters.budget && { key: "budget" as const, label: budgetLabel(dict, filters.budget) },
    filters.space && { key: "space" as const, label: spaceLabel(dict, filters.space) },
    filters.area && { key: "area" as const, label: hoodLabel(dict, filters.area) },
  ].filter((x): x is { key: keyof Filters; label: string } => !!x);

  function update(patch: Partial<Filters>) {
    setFilters((f) => ({ ...f, ...patch }));
    setLimit(PAGE_SIZE);
    setSelected(null);
    setActiveRoute(null);
  }

  function reset() {
    update(NO_FILTERS);
  }

  function toMap() {
    document.getElementById("karta")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }

  function openRoute(slug: string) {
    setSelected(null);
    if (activeRoute === slug) {
      setActiveRoute(null);
      return;
    }
    setActiveRoute(slug);
    toMap();
  }

  function showOnMap(slug: string) {
    setActiveRoute(null);
    setSelected(slug);
    toMap();
  }

  function showMore() {
    const next = visible[limit];
    setLimit((l) => l + PAGE_SIZE);
    focusCard.current = next?.place.slug ?? null;
  }

  // After "show more": focus lands on the first newly shown place.
  useEffect(() => {
    if (!focusCard.current) return;
    document.getElementById(`mesto-${focusCard.current}`)?.querySelector<HTMLElement>("h3 a")?.focus();
    focusCard.current = null;
  }, [limit]);

  // A link to a card that is still folded away (/sr#mesto-kalemegdan) unfolds the grid first, then scrolls to the card.
  const hashTarget = useRef<string | null>(null);
  const visibleRef = useRef(visible);
  useEffect(() => {
    visibleRef.current = visible;
  });
  useEffect(() => {
    function reveal() {
      const match = /^#mesto-(.+)$/.exec(decodeURIComponent(window.location.hash));
      if (!match) return;
      const index = visibleRef.current.findIndex((v) => v.place.slug === match[1]);
      if (index < 0) return;
      hashTarget.current = `mesto-${match[1]}`;
      setLimit((l) => Math.max(l, Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE));
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  useEffect(() => {
    // After the extra cards are rendered, bring the target card into view. Done a moment later and repeated once,
    // because the router and the map settle the scroll position right after load.
    const id = hashTarget.current;
    if (!id) return;
    const go = () => {
      const el = document.getElementById(id);
      if (el && el.offsetParent !== null) el.scrollIntoView({ block: "start", behavior: "auto" });
    };
    const t1 = window.setTimeout(go, 150);
    const t2 = window.setTimeout(() => {
      go();
      hashTarget.current = null;
    }, 700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [limit]);

  // Keep the selected row in view inside the list (never scrolls the page).
  useEffect(() => {
    const list = listRef.current;
    if (!selected || !list) return;
    const row = list.querySelector<HTMLElement>(`[data-slug="${CSS.escape(selected)}"]`);
    if (!row) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const listBox = list.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    list.scrollBy({
      left: rowBox.left - listBox.left - (listBox.width - rowBox.width) / 2,
      top: rowBox.top - listBox.top - (listBox.height - rowBox.height) / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  }, [selected]);

  const total = places.length;
  const count = visible.length;
  const resultsTitle = count === 0 ? dict.resultsTitleZero : tn(dict, lang, "resultsTitle", count);
  const cardsShown = Math.min(limit, count);
  const remaining = count - cardsShown;

  return (
    <>
      <section id="mapa" className="wrap section section--first" aria-label={dict.mapTitle}>
        <section
          className="filterbar"
          data-open={filtersOpen}
          aria-label={dict.filtersLabel}
          onKeyDown={(e) => {
            if (e.key === "Escape" && filtersOpen) {
              setFiltersOpen(false);
              toggleRef.current?.focus();
            }
          }}
        >
          <div className="filterbar-top">
            <button
              ref={toggleRef}
              type="button"
              className="filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls={panelId}
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <Icon name="sliders" />
              <span>{dict.filtersLabel}</span>
              {active.length > 0 && (
                <span className="count-badge">
                  <span className="vh">{fmt(dict.filtersActiveCount, { n: active.length })}</span>
                  <span aria-hidden="true">{active.length}</span>
                </span>
              )}
              <Icon name="chevronDown" className="icon chev" />
            </button>
            <p className="result-count" aria-live="polite">
              <strong>{count}</strong> {fmt(dict.countOf, { total })} <span className="rc-word">{dict.placesWord}</span>
            </p>
            {active.length > 0 && (
              <button type="button" className="reset" aria-label={dict.filtersReset} onClick={reset}>
                <Icon name="close" />
                {dict.filtersResetShort}
              </button>
            )}
          </div>
          {active.length > 0 && (
            <div className="active-filters">
              {active.map((a) => (
                <button key={a.key} type="button" className="chip chip--x" onClick={() => update({ [a.key]: null })}>
                  {a.label}
                  <Icon name="close" />
                  <span className="vh">{dict.filterRemove}</span>
                </button>
              ))}
            </div>
          )}
          <div className="filter-panel" id={panelId}>
            <ChipGroup
              label={dict.fType}
              className="fgroup--type"
              value={filters.type}
              onChange={(type) => update({ type })}
              options={options.types.map((t) => ({ value: t, label: typeLabel(dict, t), icon: <TypeIcon type={typeKey(t)} /> }))}
            />
            {options.bands.length > 0 && (
              <ChipGroup
                label={dict.fBudget}
                value={filters.budget}
                onChange={(budget) => update({ budget })}
                options={options.bands.map((b) => ({ value: b, label: budgetLabel(dict, b) }))}
              />
            )}
            <ChipGroup
              label={dict.fSpace}
              value={filters.space}
              onChange={(space) => update({ space })}
              options={options.spaces.map((s) => ({ value: s, label: spaceLabel(dict, s) }))}
            />
            <div className="fgroup">
              <label className="fgroup-label" htmlFor={areaId}>
                {dict.fArea}
              </label>
              <select
                id={areaId}
                className="select"
                data-active={filters.area !== null}
                value={filters.area ?? ""}
                onChange={(e) => update({ area: (e.target.value || null) as AreaSlug | null })}
              >
                <option value="">{dict.allCity}</option>
                {options.areas.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="btn filter-done"
              onClick={() => {
                setFiltersOpen(false);
                toggleRef.current?.focus();
              }}
            >
              {count === 0 ? dict.resultsTitleZero : tn(dict, lang, "filtersDone", count)}
            </button>
          </div>
        </section>

        <div className="explore">
          <div className="mapbox" id="karta">
            <div className="titlebar">
              <h2>{dict.mapTitle}</h2>
              <span className="dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            {route && (
              <div className="routebar">
                <p>
                  <strong>
                    {dict.routeLabel} {route.no}:
                  </strong>{" "}
                  {routeTitle(route, lang)}
                  {route.walkMin !== null && (
                    <span className="routebar-walk">
                      <Icon name="walk" />
                      {fmt(dict.walkLabel, { min: route.walkMin })}
                    </span>
                  )}
                </p>
                <span className="routebar-actions">
                  <Link className="textlink" href={localePath(lang, paths.route(route.slug))}>
                    {dict.routeOpenPage}
                  </Link>
                  <button type="button" className="btn btn--sm" onClick={() => setActiveRoute(null)}>
                    {dict.clearRoute}
                  </button>
                </span>
              </div>
            )}
            <MapView
              pins={pins}
              shown={shown}
              routeMode={!!route}
              segments={segments}
              selected={selected}
              onSelect={setSelected}
              labels={labels}
              lang={lang}
            />
            <noscript>
              <p className="map-error">{dict.mapError}</p>
            </noscript>
            <p className="mapnote">
              {route && <>{route.walkMin === null ? dict.routeNoWalkTime : dict.routeNote} </>}
              {dict.mapNote}
            </p>
          </div>

          <div className="results">
            <h2>{route ? routeTitle(route, lang) : resultsTitle}</h2>
            {shown.length === 0 ? (
              <div className="empty">
                <h3>{dict.emptyTitle}</h3>
                <p>{dict.noResults}</p>
                <button type="button" className="btn btn--sm btn--pink" onClick={reset}>
                  {dict.filtersReset}
                </button>
              </div>
            ) : (
              <ul className="rlist" ref={listRef}>
                {shown
                  .flatMap((slug) => bySlug.get(slug) ?? [])
                  .map(({ place: p, no }, i) => {
                    const number = route ? i + 1 : no;
                    return (
                      <li key={p.slug} data-slug={p.slug}>
                        <button
                          type="button"
                          className="ritem"
                          aria-pressed={p.slug === selected}
                          onClick={() => setSelected(p.slug === selected ? null : p.slug)}
                        >
                          <span className={route ? "pinbadge pinbadge--stop" : "pinbadge"}>{number}</span>{" "}
                          <span className="ritem-text">
                            <span className="rname">{p.name}</span>{" "}
                            <span className="rmeta">{hoodLabel(dict, p.areaSlug)}</span>
                          </span>
                          <TypeIcon type={typeKey(p.placeType)} />
                        </button>
                      </li>
                    );
                  })}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section id="rute" className="wrap section" aria-labelledby="rute-naslov">
        <div className="sec-head">
          <h2 className="t-h2" id="rute-naslov">
            {dict.routesTitle}
          </h2>
          <p>{dict.routesText}</p>
        </div>
        <ul className="routes">
          {routes.map((r) => (
            <li key={r.slug}>
              <RouteCard
                route={r}
                stops={r.stops.flatMap((slug) => bySlug.get(slug)?.place ?? [])}
                lang={lang}
                dict={dict}
                active={activeRoute === r.slug}
                onShow={openRoute}
              />
            </li>
          ))}
        </ul>
      </section>

      <section id="mesta" className="wrap section" aria-labelledby="mesta-naslov">
        <div className="sec-head">
          <h2 className="t-h2" id="mesta-naslov">
            {dict.gridTitle}
          </h2>
          <p>{dict.gridText}</p>
        </div>
        {count === 0 ? (
          <div className="empty">
            <h3>{dict.emptyTitle}</h3>
            <p>{dict.noResults}</p>
            <button type="button" className="btn btn--sm btn--pink" onClick={reset}>
              {dict.filtersReset}
            </button>
          </div>
        ) : (
          <>
            <div className="cards">
              {visible.map(({ place: p, no }, i) => (
                <PlaceCard key={p.slug} place={p} no={no} lang={lang} dict={dict} extra={i >= limit} onShowOnMap={showOnMap} />
              ))}
            </div>
            <div className="more-row">
              {remaining > 0 && (
                <button type="button" className="btn btn--ghost" onClick={showMore}>
                  {tn(dict, lang, "showMore", Math.min(PAGE_SIZE, remaining))}
                </button>
              )}
              <p aria-live="polite">{fmt(dict.shownOf, { n: cardsShown, total: count })}</p>
            </div>
          </>
        )}
      </section>
    </>
  );
}
