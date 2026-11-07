"""Import the Launch 20 places from the Excel master list into src/data/places.json.

Usage: python3 -I scripts/import_places.py <path-to-xlsx>

Rules (see the project brief):
- Only rows with Launch 20 = Yes are imported.
- Rows that look closed (status 'Closed / remove' or a closed note) are skipped and reported.
- Only factual fields are copied. 'What to order / do', 'Practical tip' and the research notes
  were written from Google reviews, not from the owners' visits, so they are NOT imported.
- Vibe, date type and reservation were filled by online research (some marked as guesses),
  so they are stored as *Draft fields and are not shown on the site until reviewed.
- 'visited' is true for every imported place (stated by the owners). No visit date is stored.
- Google ratings and review counts are never imported.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import openpyxl

TRANSLIT = {"đ": "dj", "Đ": "dj", "š": "s", "Š": "s", "č": "c", "Č": "c", "ć": "c", "Ć": "c", "ž": "z", "Ž": "z"}


def slugify(name: str) -> str:
    for src, dst in TRANSLIT.items():
        name = name.replace(src, dst)
    name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    name = re.sub(r"[^a-zA-Z0-9]+", "-", name).strip("-").lower()
    return name


def coords(link):
    if not link:
        return None, None
    query = parse_qs(urlparse(link).query).get("query", [""])[0]
    match = re.match(r"^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$", query)
    if not match:
        return None, None
    return float(match.group(1)), float(match.group(2))


SR_ROUTE_TITLES = {
    1: "Veče u Kinoteci",
    2: "Pozorišno veče",
    3: "Popodne u Narodnom muzeju",
    4: "Galerija i Kosančićev venac",
    5: "Iluzije i kokteli",
    6: "Zalazak sunca na tvrđavi",
    7: "Bioskop i slatkiši",
    8: "Botanička bašta i suši",
    9: "Palata nauke i indijska večera",
    10: "Savremena umetnost i kafa",
}


def load_routes(wb):
    """Routes sheet -> list of routes (ordered stop names). All route stops were visited together (per Sandra)."""
    ws = wb["Routes"]
    routes = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        if not isinstance(r[0], (int, float)):
            continue
        stops = [r[c] for c in (3, 5, 7) if r[c]]
        routes.append({"no": int(r[0]), "titleEn": r[1], "stops": stops})
    return routes


def main(xlsx_path: str) -> None:
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)
    ws = wb["Places"]
    rows = list(ws.iter_rows(values_only=True))
    idx = {h: i for i, h in enumerate(rows[0]) if h}
    notes_col = next(h for h in idx if h.startswith("Research notes"))

    routes = load_routes(wb)
    extra_names = {n for rt in routes for n in rt["stops"]}
    imported, skipped = [], []
    for r in rows[1:]:
        is_extra = r[0] in extra_names
        if not r[0] or (r[idx["Launch 20"]] != "Yes" and not is_extra):
            continue
        status = r[idx["Status"]]
        tip = str(r[idx["Practical tip"]] or "")
        notes = str(r[idx[notes_col]] or "")
        if status == "Closed / remove" or "PERMANENTLY CLOSED" in tip.upper() or "PERMANENTLY CLOSED" in notes.upper():
            skipped.append({"name": r[0], "reason": "looks closed on Google, needs a replacement"})
            continue
        lat, lng = coords(r[idx["Google Maps link"]])
        imported.append(
            {
                "slug": slugify(r[0]),
                "name": r[0],
                "neighborhood": r[idx["Neighborhood"]],
                "address": r[idx["Address"]],
                "lat": lat,
                "lng": lng,
                "mapsUrl": r[idx["Google Maps link"]],
                "placeType": r[idx["Place type"]],
                "budgetForTwoRsd": r[idx["Budget for two (RSD)"]],
                "budgetBand": r[idx["Budget band"]],
                "indoorOutdoor": r[idx["Indoor / outdoor"]],
                "bestTime": r[idx["Best time"]],
                "visited": True,  # Launch 20 and all route stops: visited together (per Sandra)
                "visitedLabel": {"sr": "Posetili smo", "en": "We've been"},
                "checkedOnline": r[idx["Details last checked"]].date().isoformat()
                if hasattr(r[idx["Details last checked"]], "date")
                else None,
                "dateTypeDraft": r[idx["Date type"]],
                "vibeDraft": r[idx["Vibe (2-3 words)"]],
                "reservationDraft": r[idx["Reservation"]],
                "take": {"sr": "TBD", "en": "TBD"},  # placeholder until the owners write their own takes
                "hours": None,
                "photo": None,
                "lgbtFriendly": None,
                "lgbtBasis": None,
                "independent": None,
                "sponsored": False,
                "reviewed": False,
            }
        )

    # The sheet can list a name twice (e.g. two Popy Coffee branches); keep the Launch 20 row.
    seen = {}
    for p_ in imported:
        seen.setdefault(p_["name"], p_)
    launch_names = {r[0] for r in rows[1:] if r[0] and r[idx["Launch 20"]] == "Yes"}
    dupe_names = [n for n in seen if sum(1 for q in imported if q["name"] == n) > 1]
    for n in dupe_names:
        print(f"duplicate name {n!r}: keeping Launch 20 row" if n in launch_names else f"duplicate name {n!r}: keeping first row")
    keep, taken = [], set()
    launch_rows = [r for r in rows[1:] if r[0] and r[idx["Launch 20"]] == "Yes"]
    launch_links = {r[0]: r[idx["Google Maps link"]] for r in launch_rows}
    for q in imported:
        if q["name"] in taken:
            continue
        if q["name"] in dupe_names and q["name"] in launch_links and q["mapsUrl"] != launch_links[q["name"]]:
            continue
        taken.add(q["name"])
        keep.append(q)
    imported = keep

    out = Path(__file__).resolve().parent.parent / "src" / "data" / "places.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(imported, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    by_name = {p["name"]: p for p in imported}
    unknown = [n for rt in routes for n in rt["stops"] if n not in by_name]
    import math

    def walk(a, b):
        # straight-line x1.3 at ~80 m/min, same rule as the Excel sheet (not routed)
        dy = (a["lat"] - b["lat"]) * 111_320
        dx = (a["lng"] - b["lng"]) * 111_320 * math.cos(math.radians(a["lat"]))
        return math.hypot(dx, dy) * 1.3

    out_routes = []
    for rt in routes:
        ps = [by_name[n] for n in rt["stops"] if n in by_name]
        legs = [round(walk(ps[i], ps[i + 1])) for i in range(len(ps) - 1)]
        out_routes.append(
            {
                "slug": f"ruta-{rt['no']}",
                "no": rt["no"],
                "title": {"sr": SR_ROUTE_TITLES.get(rt["no"], rt["titleEn"]), "en": rt["titleEn"]},
                "stops": [p["slug"] for p in ps],
                "legsM": legs,
                "walkMin": round(sum(legs) / 80),
            }
        )
    (out.parent / "routes.json").write_text(json.dumps(out_routes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"routes: {len(out_routes)}; unknown stops: {unknown}")
    for rt, o in zip(routes, out_routes):
        print(rt["no"], o["legsM"], o["walkMin"], "min")

    missing_coords = [p["name"] for p in imported if p["lat"] is None]
    dupes = [s for s in {p["slug"] for p in imported} if sum(1 for p in imported if p["slug"] == s) > 1]
    print(f"imported: {len(imported)}")
    print(f"skipped: {json.dumps(skipped, ensure_ascii=False)}")
    print(f"missing coordinates: {missing_coords}")
    print(f"duplicate slugs: {dupes}")
    print(f"budget bands: {sorted({str(p['budgetBand']) for p in imported})}")


if __name__ == "__main__":
    main(sys.argv[1])
