"""Excel -> src/data/{places,routes}.json and src/data/areas.ts

Usage:
    python3 -I scripts/import_places.py <master.xlsx> [<fill-in.xlsx>]
    (the fill-in workbook can also be given as: --content <fill-in.xlsx>)

<master.xlsx>   the research master list (sheets "Places" and "Routes"). Only factual columns are read.
<fill-in.xlsx>  optional. The workbook the owners fill in themselves (sheets "Mesta" and "Rute").
                Everything personal (our take, what to order, hours, LGBT-friendly, photo...) comes
                ONLY from here. Without it those fields are null and the site leaves them out.

What is imported from the master list
- Rows with Launch 20 = Yes, plus every place used as a route stop. Order = sheet order (the site shows numbers).
- Closed places are skipped and reported.
- If a name appears twice, the Launch 20 row wins (otherwise the first row).
- Coordinates come from `query=lat,lng` in the Google Maps link.
- A Google plus code at the start of an address is dropped.

What is never imported
- Google ratings, review counts, review text.
- The AI / online-research columns: Vibe, What to order / do, Practical tip, Research notes, Date type,
  Reservation, Best time, Details last checked.
- The master list's budget columns. Those figures derive from Google price bands and are partly guesses.

Budget: a place has a budget (budgetForTwoRsd + budgetBand, budgetSource "owners") ONLY when the owners typed
their own figure in the fill-in workbook ("Koliko smo potrošili za dvoje (RSD)"). Otherwise all three are null.

Owner corrections from the fill-in workbook (applied, not just printed): area, place type, indoor / outdoor.
"Bili smo zajedno?" = Ne removes a place from the site, from its routes and from the sitemap.

Needs: pip install openpyxl
"""
import datetime as dt
import json
import math
import re
import sys
import unicodedata
import zipfile
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse

import openpyxl

DATA_DIR = Path(__file__).resolve().parent.parent / "src" / "data"

# The route URL slug is derived from these Serbian working titles and must stay stable.
# It never changes, whatever title the owners type later.
ROUTE_SLUG_SOURCE = {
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

# Default displayed titles (the copy deck's titles). The fill-in workbook's "Rute" sheet is pre-filled with
# the same text; whatever it holds is what the site shows (pages read route.title[lang] and nothing else).
ROUTE_TITLES = {
    1: ("Film u Kinoteci, pa na večeru", "A film at Kinoteka, then dinner"),
    2: ("Pozorišno veče", "A night at the theatre"),
    3: ("Popodne u Narodnom muzeju", "An afternoon at the National Museum"),
    4: ("Od galerije do Kosančićevog venca", "From the gallery to Kosančićev venac"),
    5: ("Iluzije, klopa i piće", "Illusions, food and drinks"),
    6: ("Zalazak sunca na Kalemegdanu", "Sunset at Kalemegdan"),
    7: ("Bioskop i nešto slatko", "A film and something sweet"),
    8: ("Botanička bašta i suši", "Botanical Garden and sushi"),
    9: ("Palata nauke i indijska kuhinja", "Palata nauke and Indian food"),
    10: ("Savremena umetnost i kafa", "Contemporary art and coffee"),
}

# Area labels that are plain geography, corrected by the supervisor after review (by place slug).
# The area names must exist in KNOWN_AREAS below.
AREA_OVERRIDES = {
    "narodno-pozoriste": "Trg republike",  # stands on Trg republike, not on Knez Mihailova
    "narodni-muzej-srbije": "Trg republike",  # same square
    "milagro": "Zemun",  # Kej oslobođenja is the Zemun quay, not Gardoš
    "aleksandar-club-ski-staza": "Košutnjak",  # "Čukarica" is a municipality, the place is in Košutnjak
}

# Every area name the site has a label for (src/lib/i18n.ts). The workbook's "Kraj (ispravka)" list uses
# these too. The generated src/data/areas.ts lists all of them, used or not.
KNOWN_AREAS = [
    "Čukarica", "Dorćol", "Gardoš", "Kalemegdan", "Knez Mihailova", "Košutnjak", "Kosančićev venac",
    "Slavija", "Tašmajdan", "Terazije / center", "Trg republike", "Ušće", "Zemun",
]

# Display names of the place types in the fill-in workbook (same words as on the site).
TYPE_BY_SR = {
    "restoran": "Restaurant",
    "bar": "Bar / wine bar",
    "kafić": "Café",
    "poslastičarnica": "Dessert / bakery",
    "muzej ili galerija": "Museum / gallery",
    "bioskop, pozorište, svirka": "Cinema / theatre / live music",
    "park ili šetnja": "Park / walk",
    "aktivnost ili radionica": "Activity / workshop",
}
SPACE_BY_SR = {"unutra": "Indoor", "napolju": "Outdoor", "unutra i napolju": "Both"}

# Routes whose straight-line walking estimate is meaningless. crossesRiver: the line crosses the Sava,
# so the leg and the total walking time are published as null and the site must not show minutes.
ROUTE_OVERRIDES = {
    10: {"crossesRiver": True},
}

# Fill-in workbook: sheet names and column headers (matched ignoring case and extra spaces).
FILL_PLACES_SHEET = "Mesta"
FILL_ROUTES_SHEET = "Rute"
H_SLUG = "Slug"  # join key on both sheets (locked column)
FILL_PLACE_NAME = ("Name", "Naziv", "Mesto")  # fallback key when a row has no slug
FILL_ROUTE_NO = ("No", "#")  # fallback key when a row has no slug
H_TAKE_SR = "Naš utisak (SR)"
H_TAKE_EN = "Our take (EN)"
H_ORDER_SR = "Šta naručiti / raditi (SR)"
H_ORDER_EN = "What to order / do (EN)"
H_HOURS = "Radno vreme"
H_HOURS_VERIFIED = "Provereno dana"
H_RESERVATION = "Rezervacija"
H_LGBT = "LGBT-friendly?"
H_LGBT_BASIS = "Na osnovu čega"
H_INDEPENDENT = "Nezavisan lokal?"
H_PHOTO = "Fotografija"
H_PHOTO_FILE = "Naziv fajla"
H_PHOTO_CREDIT = "Potpis fotografije"
H_PLACE_FIXES = "Ispravke podataka"  # free text for humans: printed, never published
H_BUDGET = "Koliko smo potrošili za dvoje (RSD)"
H_TOGETHER = "Bili smo zajedno?"
H_AREA_FIX = "Kraj (ispravka)"
H_TYPE_FIX = "Tip mesta (ispravka)"
H_SPACE_FIX = "Unutra / napolju (ispravka)"
H_ROUTE_TITLE_SR = "Naslov (SR)"
H_ROUTE_TITLE_EN = "Title (EN)"
H_ROUTE_BLURB_SR = ("Opis rute (SR)", "Opis (SR)")
H_ROUTE_BLURB_EN = ("Route blurb (EN)", "Blurb (EN)")
H_ROUTE_ORDER_OK = "Redosled stanica OK?"
H_ROUTE_FIXES = "Ispravke / napomene"  # printed, never published

RESERVATION = {"obavezna": "required", "preporučena": "recommended", "preporucena": "recommended", "nije potrebna": "none"}
YES_NO = {"da": True, "ne": False, "ne znamo": None}
PHOTO_SOURCE = {"naša": "own", "nasa": "own", "dozvola lokala": "venue", "nemamo": None}

EMPTY = {"", "tbd", "-", "–", "—", "?", "uskoro"}
PHOTO_DIR = DATA_DIR.parent.parent / "public" / "photos"
TRANSLIT = str.maketrans({"đ": "dj", "Đ": "dj", "š": "s", "Š": "s", "č": "c", "Č": "c", "ć": "c", "Ć": "c", "ž": "z", "Ž": "z"})

warnings = []
owner_notes = []  # corrections the owners typed for a human to apply in the master list


def warn(message):
    warnings.append(message)


def clean(value):
    """Cell -> one-line trimmed string, or None for empty / TBD / dash placeholders."""
    if value is None:
        return None
    text = re.sub(r"\s+", " ", str(value)).strip()
    return None if text.lower() in EMPTY else text


def slugify(text):
    text = unicodedata.normalize("NFKD", text.translate(TRANSLIT)).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()


def norm(header):
    return re.sub(r"\s+", " ", str(header)).strip().lower()


def address(value):
    """Address text without a leading Google plus code ("RCX7+83, Kej Oslobodjenja 55" -> "Kej Oslobodjenja 55")."""
    text = clean(value)
    return re.sub(r"^[A-Z0-9]{4}\+[A-Z0-9]{2,3},?\s*", "", text) if text else None


def coords(link):
    query = parse_qs(urlparse(link or "").query).get("query", [""])[0]
    match = re.fullmatch(r"\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*", query)
    return (float(match.group(1)), float(match.group(2))) if match else (None, None)


def iso_date(value, where):
    """Excel date, '2026-11-10' or '10.11.2026.' -> '2026-11-10'. Anything else -> None + warning."""
    if isinstance(value, dt.datetime):
        return value.date().isoformat()
    if isinstance(value, dt.date):
        return value.isoformat()
    text = clean(value)
    if text is None:
        return None
    for pattern, order in ((r"(\d{4})-(\d{1,2})-(\d{1,2})", (1, 2, 3)), (r"(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?", (3, 2, 1))):
        match = re.fullmatch(pattern, text)
        if match:
            try:
                return dt.date(*(int(match.group(i)) for i in order)).isoformat()
            except ValueError:
                break
    warn(f"{where}: cannot read the date {text!r} (use e.g. 10.11.2026), ignored")
    return None


def choice(value, table, where):
    """Dropdown cell -> mapped value. Unknown text -> None + warning."""
    text = clean(value)
    if text is None:
        return None
    if text.lower() in table:
        return table[text.lower()]
    warn(f"{where}: unknown value {text!r} (expected one of: {', '.join(table)}), ignored")
    return None


def localized(sr, en):
    sr, en = clean(sr), clean(en)
    return {"sr": sr, "en": en} if sr or en else None


def sheet_rows(ws):
    """Worksheet -> list of {normalised header: cell value}. The first row is the header."""
    rows = ws.iter_rows(values_only=True)
    headers = [norm(h) if h is not None else None for h in next(rows, [])]
    return [{h: v for h, v in zip(headers, row) if h} for row in rows]


def first(row, headers):
    for h in headers:
        if row.get(norm(h)) is not None:
            return row[norm(h)]
    return None


# ---------------------------------------------------------------- fill-in workbook (owners' own words)

EMPTY_PLACE_FILL = {
    "together": True,
    "areaFix": None,
    "typeFix": None,
    "spaceFix": None,
    "budgetForTwoRsd": None,
    "budgetBand": None,
    "budgetSource": None,
    "take": None,
    "order": None,
    "hours": None,
    "reservation": None,
    "lgbtFriendly": None,
    "lgbtBasis": None,
    "independent": None,
    "photo": None,
}


def band_for(rsd):
    """Budget band label for a figure the owners typed (what they spent for two)."""
    if rsd == 0:
        return "Free"
    if rsd < 2000:
        return "Under 2,000"
    if rsd < 4000:
        return "2,000-4,000"
    if rsd < 7000:
        return "4,000-7,000"
    return "7,000+"


def money(value, where):
    """Owner's figure (number or text such as '3.500 RSD') -> whole dinars, or None + warning."""
    if value is None or (isinstance(value, str) and not value.strip()):
        return None
    if isinstance(value, bool):
        number = None
    elif isinstance(value, (int, float)):
        number = float(value)
    else:
        text = re.sub(r"(?i)\s*(rsd|din\.?|dinara)\s*$", "", str(value).strip())
        number = float(re.sub(r"[.\s]", "", text)) if re.fullmatch(r"\d{1,3}([.\s]\d{3})+|\d+", text) else None
    if number is None or number < 0 or number != int(number):
        warn(f"{where}: cannot read the amount {value!r} (use a whole number of dinars, e.g. 3500), ignored")
        return None
    return int(number)


def place_fill(row, name):
    get = lambda header: row.get(norm(header))  # noqa: E731
    fill = dict(EMPTY_PLACE_FILL)
    amount = money(get(H_BUDGET), f"{name} / {H_BUDGET}")
    if amount is not None:
        fill.update(budgetForTwoRsd=amount, budgetBand=band_for(amount), budgetSource="owners")
    together = (clean(get(H_TOGETHER)) or "da").lower()
    if together not in ("da", "ne"):
        warn(f"{name} / {H_TOGETHER}: unknown value {together!r} (expected Da or Ne), treated as Da")
        together = "da"
    fill["together"] = together == "da"
    fill["areaFix"] = choice(get(H_AREA_FIX), {a.lower(): a for a in KNOWN_AREAS}, f"{name} / {H_AREA_FIX}")
    fill["typeFix"] = choice(get(H_TYPE_FIX), TYPE_BY_SR, f"{name} / {H_TYPE_FIX}")
    fill["spaceFix"] = choice(get(H_SPACE_FIX), SPACE_BY_SR, f"{name} / {H_SPACE_FIX}")
    fill["take"] = localized(get(H_TAKE_SR), get(H_TAKE_EN))
    fill["order"] = localized(get(H_ORDER_SR), get(H_ORDER_EN))

    hours = clean(get(H_HOURS))
    if hours:
        verified = iso_date(get(H_HOURS_VERIFIED), f"{name} / {H_HOURS_VERIFIED}")
        if verified:
            fill["hours"] = {"text": hours, "verified": verified}
        else:
            warn(f"{name}: opening hours have no '{H_HOURS_VERIFIED}' date, so they were NOT imported")

    fill["reservation"] = choice(get(H_RESERVATION), RESERVATION, f"{name} / {H_RESERVATION}")
    fill["independent"] = choice(get(H_INDEPENDENT), YES_NO, f"{name} / {H_INDEPENDENT}")

    lgbt = choice(get(H_LGBT), YES_NO, f"{name} / {H_LGBT}")
    basis = clean(get(H_LGBT_BASIS))
    if lgbt and not basis:
        warn(f"{name}: LGBT-friendly is 'Da' but '{H_LGBT_BASIS}' is empty, so it was NOT imported")
        lgbt = None
    fill["lgbtFriendly"] = lgbt
    fill["lgbtBasis"] = basis if lgbt is not None else None

    source = choice(get(H_PHOTO), PHOTO_SOURCE, f"{name} / {H_PHOTO}")
    file = clean(get(H_PHOTO_FILE))
    file = Path(file.replace("\\", "/")).name if file else None
    if source and file and not (PHOTO_DIR / file).is_file():
        warn(f"{name}: photo file public/photos/{file} does not exist, so the photo was NOT imported")
    elif source and file:
        fill["photo"] = {"file": file, "source": source, "credit": clean(get(H_PHOTO_CREDIT))}
    elif source or file:
        warn(f"{name}: a photo needs both '{H_PHOTO}' (Naša / Dozvola lokala) and '{H_PHOTO_FILE}', so it was NOT imported")
    if clean(get(H_PLACE_FIXES)):
        owner_notes.append(f"{name}: {clean(get(H_PLACE_FIXES))}")
    return fill


def load_fill(path):
    """-> ({place slug: (label, fill)}, {route key: fill}). Both empty when there is no workbook.

    A route key is its slug, or its number when the row has no slug.
    """
    if not path:
        return {}, {}
    try:
        wb = openpyxl.load_workbook(path, data_only=True)
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as error:
        sys.exit(f"error: cannot open the fill-in workbook {path!r}: {error}")
    places, routes = {}, {}
    if FILL_PLACES_SHEET in wb.sheetnames:
        for row in sheet_rows(wb[FILL_PLACES_SHEET]):
            name = clean(first(row, FILL_PLACE_NAME))
            slug = clean(row.get(norm(H_SLUG))) or (slugify(name) if name else None)
            if slug:
                places[slug] = (name or slug, place_fill(row, name or slug))
    else:
        warn(f"fill-in workbook has no sheet '{FILL_PLACES_SHEET}'")
    if FILL_ROUTES_SHEET in wb.sheetnames:
        for row in sheet_rows(wb[FILL_ROUTES_SHEET]):
            no = first(row, FILL_ROUTE_NO)
            key = clean(row.get(norm(H_SLUG))) or (int(no) if str(no).strip().isdigit() else None)
            if key is None:
                continue
            routes[key] = {
                "titleSr": clean(row.get(norm(H_ROUTE_TITLE_SR))),
                "titleEn": clean(row.get(norm(H_ROUTE_TITLE_EN))),
                "blurb": localized(first(row, H_ROUTE_BLURB_SR), first(row, H_ROUTE_BLURB_EN)),
            }
            if (clean(row.get(norm(H_ROUTE_ORDER_OK))) or "").lower() == "ne":
                owner_notes.append(f"route {key}: the owners say the stop order is NOT ok; fix it in the master list")
            if clean(row.get(norm(H_ROUTE_FIXES))):
                owner_notes.append(f"route {key}: {clean(row.get(norm(H_ROUTE_FIXES)))}")
    else:
        warn(f"fill-in workbook has no sheet '{FILL_ROUTES_SHEET}'")
    return places, routes


# ---------------------------------------------------------------- master list (facts only)


def load_routes(wb):
    routes = []
    for row in wb["Routes"].iter_rows(min_row=2, values_only=True):
        if isinstance(row[0], (int, float)):
            routes.append({"no": int(row[0]), "titleEn": clean(row[1]), "stops": [row[c].strip() for c in (3, 5, 7) if clean(row[c])]})
    return routes


def is_closed(row):
    notes = " ".join(str(v or "") for h, v in row.items() if h == "practical tip" or h.startswith("research notes"))
    return row.get("status") == "Closed / remove" or "PERMANENTLY CLOSED" in notes.upper()


def load_places(wb, route_stop_names):
    """-> (rows to publish, in sheet order; names skipped because closed)."""
    chosen, skipped = {}, []  # name -> row; dicts keep the position of the first occurrence
    for row in sheet_rows(wb["Places"]):
        name = clean(row.get("name"))
        launch = row.get("launch 20") == "Yes"
        if not name or not (launch or name in route_stop_names):
            continue
        if is_closed(row):
            skipped.append(name)
            continue
        row["name"] = name
        if name not in chosen:
            chosen[name] = row
        else:
            print(f"note: '{name}' appears more than once; keeping the Launch 20 row")
            if launch and chosen[name].get("launch 20") != "Yes":
                chosen[name] = row
    return list(chosen.values()), skipped


def walk_m(a, b):
    """Approximate walking metres: straight line x 1.3 (not routed)."""
    dy = (a["lat"] - b["lat"]) * 111_320
    dx = (a["lng"] - b["lng"]) * 111_320 * math.cos(math.radians(a["lat"]))
    return math.hypot(dx, dy) * 1.3


def leg_minutes(metres):
    """Whole minutes for one leg, ~80 m per minute, at least 1. The site computes the same number."""
    return max(1, round(metres / 80))


def write_json(name, data):
    (DATA_DIR / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main(master_path, fill_path=None):
    try:
        wb = openpyxl.load_workbook(master_path, data_only=True)
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as error:
        sys.exit(f"error: cannot open the master workbook {master_path!r}: {error}")
    fill_places, fill_routes = load_fill(fill_path)
    route_rows = load_routes(wb)
    rows, skipped = load_places(wb, {n for r in route_rows for n in r["stops"]})

    places = []
    excluded = []  # places the owners did not visit together: left out of the site and its routes
    for row in rows:
        name = row["name"]
        slug = slugify(name)
        lat, lng = coords(row.get("google maps link"))
        fill = dict(fill_places.pop(slug, (name, EMPTY_PLACE_FILL))[1])
        if not fill.pop("together"):
            excluded.append(name)
            warn(f"{name}: '{H_TOGETHER}' is Ne, so the place is NOT published (also removed from its routes)")
            continue
        area = AREA_OVERRIDES.get(slug) or clean(row.get("neighborhood"))
        area = fill.pop("areaFix") or area
        place_type = fill.pop("typeFix") or clean(row.get("place type"))
        space = fill.pop("spaceFix") or clean(row.get("indoor / outdoor"))
        address_text = address(row.get("address"))
        places.append(
            {
                "slug": slug,
                "name": name,
                "neighborhood": area,
                "areaSlug": slugify(area) if area else None,
                "address": address_text,
                "lat": lat,
                "lng": lng,
                # Opens the venue (searched by name and address), not bare coordinates.
                "mapsUrl": "https://www.google.com/maps/search/?api=1&query=" + quote(f"{name}, {address_text}") if address_text else None,
                "placeType": place_type,
                "indoorOutdoor": space,
                "visited": True,  # stated by the owners for all Launch 20 places and route stops; no dates kept
                **fill,
                "sponsored": False,
            }
        )
    for slug, (name, _) in fill_places.items():
        warn(f"fill-in workbook: '{name}' (slug {slug}) is not a published place, row ignored")

    by_name = {p["name"]: p for p in places}
    routes = []
    for r in route_rows:
        for stop in r["stops"]:
            if stop not in by_name and stop not in excluded:
                warn(f"route {r['no']}: stop '{stop}' is not a published place, left out of the route")
            elif stop in excluded:
                warn(f"route {r['no']}: stop '{stop}' was removed (not visited together), left out of the route")
        stops = [by_name[n] for n in r["stops"] if n in by_name]
        slug = slugify(ROUTE_SLUG_SOURCE.get(r["no"], r["titleEn"]))
        fill = fill_routes.pop(slug, None) or fill_routes.pop(f"ruta-{r['no']}", None) or fill_routes.pop(r["no"], {})
        if len(stops) < 2:
            warn(f"route {r['no']} ({slug}) has fewer than 2 published stops, so the route is NOT published")
            continue
        crosses_river = ROUTE_OVERRIDES.get(r["no"], {}).get("crossesRiver", False)
        legs = [round(walk_m(a, b)) for a, b in zip(stops, stops[1:])]
        title_sr, title_en = ROUTE_TITLES.get(r["no"], (r["titleEn"], r["titleEn"]))
        routes.append(
            {
                "slug": slug,
                "no": r["no"],
                "title": {"sr": fill.get("titleSr") or title_sr, "en": fill.get("titleEn") or title_en},
                "blurb": fill.get("blurb"),
                "stops": [p["slug"] for p in stops],
                "legsM": [None] * len(legs) if crosses_river else legs,
                # The total is the sum of the minutes shown for each leg, so the page adds up.
                "walkMin": None if crosses_river else sum(leg_minutes(m) for m in legs),
                "crossesRiver": crosses_river,
            }
        )
    for key in fill_routes:
        warn(f"fill-in workbook: route {key} does not exist, row ignored")

    areas = {slugify(a): a for a in KNOWN_AREAS}
    for p in places:
        if p["neighborhood"] not in KNOWN_AREAS:
            sys.exit(f"error: area {p['neighborhood']!r} of '{p['name']}' has no label yet; add it to KNOWN_AREAS here and to src/lib/i18n.ts")
    area_lines = "".join(f"  {{ slug: {json.dumps(s)}, name: {json.dumps(n, ensure_ascii=False)} }},\n" for s, n in sorted(areas.items()))

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    write_json("places.json", places)
    write_json("routes.json", routes)
    (DATA_DIR / "areas.ts").write_text(
        "// Generated by scripts/import_places.py. Do not edit by hand.\n"
        "// `name` is the Serbian name; display names per language live in the copy layer (src/lib/i18n.ts).\n"
        f"export const AREAS = [\n{area_lines}] as const;\n\n"
        'export type AreaSlug = (typeof AREAS)[number]["slug"];\n',
        encoding="utf-8",
    )

    count = lambda items, test: sum(1 for item in items if test(item))  # noqa: E731
    print(f"places: {len(places)}   routes: {len(routes)}   areas in use: {len({p['areaSlug'] for p in places})}")
    print(
        f"filled in by the owners: our take SR {count(places, lambda p: p['take'] and p['take']['sr'])}/{len(places)}, "
        f"EN {count(places, lambda p: p['take'] and p['take']['en'])}/{len(places)}; "
        f"hours {count(places, lambda p: p['hours'])}/{len(places)}; photos {count(places, lambda p: p['photo'])}/{len(places)}; "
        f"route blurbs {count(routes, lambda r: r['blurb'])}/{len(routes)}; "
        f"budget figures {count(places, lambda p: p['budgetForTwoRsd'] is not None)}/{len(places)}"
    )
    print(f"fill-in workbook: {fill_path or 'none (personal fields stay empty)'}")
    print(f"skipped as closed: {skipped or 'none'}")
    for r in routes:
        walk = "crosses the river, no walking estimate" if r["crossesRiver"] else f"legs {r['legsM']} m, about {r['walkMin']} min"
        print(f"  route {r['no']:>2} /{r['slug']}: {walk}")
    if owner_notes:
        print("corrections typed by the owners (apply them by hand in the master list):")
        for note in owner_notes:
            print(f"  > {note}")
    print(f"warnings: {len(warnings)}")
    for w in warnings:
        print(f"  ! {w}")
    print("Now run: npm run check-data")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--content"]
    if len(args) not in (1, 2):
        sys.exit(__doc__)
    main(*args)
