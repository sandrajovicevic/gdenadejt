# gdenadejt.rs

Belgrade date ideas. Next.js 16 (App Router), Serbian first, English toggle. Map: MapLibre + OpenFreeMap.

## Run locally
    npm install
    npm run dev        # http://localhost:3000  (redirects to /sr)
    npm run build

## Data
`src/data/places.json` and `src/data/routes.json` are generated from the Excel master list:

    python3 -I scripts/import_places.py path/to/gdenadejt-places-populated.xlsx

Needs `pip install openpyxl`. The Excel file is not part of this repo. Only factual fields are imported;
Google ratings, reviews and review-derived text are never copied. "Our take" is `TBD` until written.

## Map worker
`public/maplibre/` holds MapLibre's web worker (committed on purpose). After upgrading `maplibre-gl`, run `npm run copy-worker` and commit the result.

## Switches (src/lib/config.ts)
- `SHOW_SUPPORT_STRIP`: donation strip, off until a payment method is decided.
- `SHOW_LGBT_CLAIM`: off until each place has a stated basis.

## Preview vs launch
Pages are `noindex` by default. At launch set the env var `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## Deploy (Vercel)
1. Push this folder to a private GitHub repo.
2. vercel.com > Add New > Project > import the repo. Defaults work (Next.js, `npm run build`).
3. Vercel Hobby is non-commercial only: fine for a preview, upgrade before ads, sponsors or donations.
4. Custom domain: add gdenadejt.rs in Vercel, then set the DNS records it shows at Loopia.
