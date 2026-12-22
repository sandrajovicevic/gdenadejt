# gdenadejt.rs

[![CI](https://github.com/sandrajovicevic/gdenadejt/actions/workflows/ci.yml/badge.svg)](https://github.com/sandrajovicevic/gdenadejt/actions/workflows/ci.yml)

Belgrade date ideas: a curated map of places we actually went to, filters, and ready-made routes. Serbian first, English toggle.
A personal side project, built end to end by me (product, data model, design, code, deployment).

![Home page, desktop](docs/home.png)

![Interactive map with clustered markers](docs/map.png)

<img src="docs/home-mobile.png" alt="Home page on a phone" width="300">

## What it is

- 29 places we personally visited, plus 10 date routes (two or three stops, with walking times between them).
- An interactive map (MapLibre, clustered markers) linked to filters: type of place, indoors or outdoors, part of town.
- Static Next.js site: no accounts, no cookies, no database. Visits are counted with Vercel Web Analytics (cookie-free, aggregate only).

Stack: Next.js 16 (App Router) and React 19, TypeScript (strict), plain CSS, MapLibre GL with OpenFreeMap tiles, Supercluster,
self-hosted fonts. Data pipeline in Python (Excel to JSON) and Node (build-time checks). Hosted on Vercel.

## Decisions worth explaining

- **No invented facts.** A place page shows only what we typed ourselves: our take, what to order, opening hours with the
  date we checked them, what we spent. Google ratings, reviews, photos and any AI-drafted text are never imported. A missing
  field is hidden, not filled in.
- **The data is checked on every build, and the check itself is tested.** `scripts/check_data.mjs` runs before `next build` and fails it on broken coordinates,
  duplicate slugs, routes that point to missing places, or fields that need a stated basis (for example a "friendly to LGBT
  guests" claim needs the reason written down, otherwise it is switched off).
- **Fully static.** Every page is pre-rendered (about 90), so the site is fast, cheap to host and has nothing to attack on the
  server side. The Excel master list is the single source; `scripts/import_places.py` turns it into the JSON the site reads.
- **No cookies.** Visit counting uses Vercel Web Analytics, which sets no cookies and identifies a visitor only by a hash that resets daily, so there is nothing to consent to and the privacy page can stay short. The privacy page names the service.
- **Safe by default for a pre-launch site.** Every page is `noindex` until a single environment variable is set, and
  feature switches (donation strip, LGBT claim, sponsored places) are off until their content and basis exist.
- **Security headers and a staged Content Security Policy.** An enforced policy for scripts, workers and framing, and the full
  policy in report-only mode first, so a mistake cannot break the map.
- **Accessibility.** Keyboard-reachable filters, skip link, visible focus, text contrast checked against the palette, and a
  no-JavaScript fallback that lists every place.

## What I learned

- Treating the data as a product: separating "facts from a master list" from "things only the owners can say" made the
  content workflow (a fill-in workbook keyed by slug) and the build-time checks fall out naturally.
- MapLibre's web worker would not load under Next 16's Turbopack bundling. I fixed it by committing the worker file and pointing
  MapLibre at it, and documented why so a dependency upgrade does not silently break the map.
- Next 16 differs from older App Router code: route params are Promises, and the 404 for unknown languages needs the new global
  not-found file. The repository's `AGENTS.md` warns about this for the same reason.
- Deployment details matter: Vercel refused to build commits whose author email matched no GitHub account, and its free tier is
  non-commercial only, which affects when ads or sponsors could be added.
- Tests against reality: a map that works in a mock can still fail on mobile (filters filled the first screen, decorations
  overlapped the heading), so I checked narrow screens and fixed layout rather than trusting desktop.
- Developed with AI assistance (Claude); product decisions, content and review are mine.

## Developer notes

## Run locally

    npm install
    npm run dev          # http://localhost:3000, redirects to /sr
    npm run build        # runs the data check first
    npm test             # Vitest: distances, URLs, SEO output, data rules, and the build-time data check
    npm run typecheck
    npm run lint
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
Vercel's free Hobby plan is non-commercial only; upgrade before ads, sponsors or donations. Commit author emails must match a GitHub account (use the GitHub noreply address) or Vercel blocks the deployment.
