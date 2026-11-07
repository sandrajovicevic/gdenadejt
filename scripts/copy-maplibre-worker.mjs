// Copies MapLibre's web worker into public/ so it loads under Next's bundler (it can't be bundled inline).
import { cpSync, mkdirSync } from "node:fs";
const src = "node_modules/maplibre-gl/dist";
mkdirSync("public/maplibre", { recursive: true });
for (const f of ["maplibre-gl-worker.mjs"]) cpSync(`${src}/${f}`, `public/maplibre/${f}`);
