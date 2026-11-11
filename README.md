# gdenadejt.rs

Belgrade date ideas: curated places, a filterable map and ready-made routes. Next.js 16 (App Router), fully static,
Serbian first with an English toggle. Map: MapLibre with OpenFreeMap tiles. No analytics, no cookies, no accounts.

## Run locally

    npm install
    npm run dev          # http://localhost:3000, redirects to /sr
    npm run build        # runs the data check first
    npm run start

## Structure

- `src/app/[lang]/...`: all pages (home, `mesta/[slug]`, `rute/[slug]`, `o-nama`, `kako-biramo`, `privatnost`), the
  language comes from the first URL segment (`sr` or `en`). `src/app/global-not-found.tsx` is the 404 for every other address.
- `src/lib/i18n.ts`: every user-facing string, Serbian and English with exactly the same keys (a missing key is a type error).
- `src/lib/places.ts`: server-side data layer. It reads the generated JSON.
- `src/lib/public.ts`: the client-safe part (types, distances). Interactive components (`Explorer`, `MapView`, cards)
  get trimmed `PublicPlace` objects as props and never import the JSON, so gated or unused fields do not reach the browser.
- `src/lib/config.ts`: site switches and constants (see below).
- `src/data/*`: generated, never edit by hand.
- `scripts/import_places.py`: Excel to `src/data`. `scripts/check_data.mjs`: stops the build on bad data.

## Data and the fill-in workbook

    python3 -I scripts/import_places.py <master.xlsx> [<gdenadejt-content-to-fill.xlsx>]
    npm run check-data

Needs `pip install openpyxl`. The Excel files are not part of this repo.

- The master list supplies facts only: name, address, map position, type, area, indoor / outdoor. Google ratings,
  reviews, price bands and the AI-drafted columns are never imported.
- The fill-in workbook is what the owners edit (sheets "Mesta" and "Rute"; rows are matched by the `Slug` column and
  headers by their exact text). Everything personal comes only from here: our take, what to order, opening hours (with
  the date they were checked), reservation, LGBT-friendly (needs a stated basis), independent, photo (needs a source
  and a file in `public/photos/`), route titles and blurbs.
  - **Budget**: a place shows "what we spent for two" only when the owners type their own figure in "Koliko smo potrošili
    za dvoje (RSD)". Without it, budget is null everywhere. The budget filter appears once one place has a figure.
  - **Corrections**: "Kraj (ispravka)", "Tip mesta (ispravka)" and "Unutra / napolju (ispravka)" replace the master
    list's value. "Ispravke podataka" is free text for humans, printed by the import and never published.
  - **"Bili smo zajedno?" = Ne** removes the place from the site, from its routes and from the sitemap. A route left with
    fewer than two stops is dropped, too. The import prints a warning for each.
  - **Route titles**: the "Rute" sheet is pre-filled with the titles the site shows. Whatever is in that sheet is shown
    (the page reads `route.title[lang]`). URLs never change: they come from `ROUTE_SLUG_SOURCE` in the import script.
- Without the workbook all personal fields stay empty and the site simply leaves them out.
- `AREA_OVERRIDES` in the import script holds reviewed corrections of plain geography (by place slug).
- Anything the import drops (hours without a date, unknown dropdown values, unreadable amounts ...) is a warning at the end of the run.
- Route 10 crosses the Sava, so it has no walking time (`ROUTE_OVERRIDES`). Route totals are the sum of the leg minutes shown.

Rebuilding the workbook from the current data (needs the script that ships with the content files): 
`python3 -I build_workbook.py src/data/places.json src/data/routes.json out.xlsx`.

## Photos
Put files in `public/photos/` and name them in the workbook. Only own photos or photos used with the venue's written
permission. Never Google photos.

## Switches

`src/lib/config.ts`:
- `SHOW_SUPPORT_STRIP` (plus `SUPPORT_URL`): donation strip, off.
- `SHOW_LGBT_CLAIM`: off until each place has a stated basis. While off, the data is nulled before it reaches any client code.
- `HOSTING_PROVIDER`: named on the privacy page; change it if the hosting changes.
- `CONTACT_EMAIL`, `INSTAGRAM_HANDLE`: unset or assumed until the owners confirm; lines that need them stay hidden.
- A place is sponsored only if its `sponsored` flag is true (none are); the sponsored strings are then sent to the browser.

Environment variables (build time):
- `NEXT_PUBLIC_ALLOW_INDEXING=true`: the launch switch. Without it every page is `noindex`, `robots.txt` blocks crawlers and
  `X-Robots-Tag: noindex` is sent (preview mode).
- `NEXT_PUBLIC_SITE_URL`: defaults to `https://gdenadejt.rs`; used for canonical URLs, sitemap and structured data.
- `CSP_ENFORCE_FULL=true`: see below.

## Security headers (next.config.ts)
Every response carries X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy and HSTS. The Content
Security Policy has an enforced part (scripts, workers, objects, framing: own origin only) and the full policy (map tiles,
self-hosted fonts, images) in report-only mode. After the first real deploy, open the site with the console open: if no
"Content Security Policy" messages appear while the map loads, set `CSP_ENFORCE_FULL=true` and redeploy.
Fonts are self-hosted from npm packages; the only third-party host is the map tile server.

## Map worker
`public/maplibre/` holds MapLibre's web worker (committed on purpose). After upgrading `maplibre-gl`, run `npm run copy-worker`
and commit the result.

## Preview versus launch
Preview: default build, `noindex` everywhere, root address redirects (307) to `/sr`.
Launch: set `NEXT_PUBLIC_ALLOW_INDEXING=true` and the real `NEXT_PUBLIC_SITE_URL`, confirm the Instagram handle and a contact
address in `config.ts`, check the privacy text with a lawyer, then flip `CSP_ENFORCE_FULL` after checking the console.

## Deploy
Any host for a static Next.js build works. For Vercel: import the repository (defaults work: Next.js, `npm run build`).
Vercel's free Hobby plan is non-commercial only; upgrade before ads, sponsors or donations. Use a project account and project
repository name, not a personal one, when the site is meant to stay anonymous.
