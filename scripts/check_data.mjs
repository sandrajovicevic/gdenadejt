// Checks src/data before every build (npm run check-data; also runs as "prebuild").
// Plain Node, no dependencies, reads only files inside this repo. If it fails, the build stops
// and the list below says exactly what to fix (usually: fix the Excel, re-run the import).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// CHECK_DATA_ROOT lets the tests point the check at a throw-away copy of the data.
const root = process.env.CHECK_DATA_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const fail = (message) => problems.push(message);

// Belgrade and its close surroundings.
const BOX = { latMin: 44.6, latMax: 45.0, lngMin: 20.2, lngMax: 20.7 };
// Fields drafted by AI from online research, or taken from Google. They must never be published.
const FORBIDDEN = /draft|^vibe|^datetype$|^besttime$|^checkedonline$|^practicaltip$|^researchnotes$|^notes$|rating|review/i;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function load(file) {
  const path = join(root, "src", "data", file);
  if (!existsSync(path)) {
    fail(`${file}: file is missing (run the import, see README)`);
    return [];
  }
  try {
    const data = JSON.parse(readFileSync(path, "utf8"));
    if (Array.isArray(data) && data.length > 0) return data;
    fail(`${file}: expected a non-empty list`);
  } catch (error) {
    fail(`${file}: not valid JSON (${error.message})`);
  }
  return [];
}

function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Walks every key and string of a record: no placeholders, no forbidden fields.
function scan(value, where) {
  if (typeof value === "string") {
    if (/\bTBD\b/i.test(value)) fail(`${where}: contains the placeholder "TBD"`);
    if (value.trim() === "") fail(`${where}: empty text (should be null)`);
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => scan(item, `${where}[${i}]`));
  } else if (value && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) {
      if (FORBIDDEN.test(key)) fail(`${where}: field "${key}" is not allowed in published data`);
      scan(inner, `${where}.${key}`);
    }
  }
}

function checkSlugs(list, label) {
  const seen = new Set();
  for (const item of list) {
    if (typeof item.slug !== "string" || !SLUG.test(item.slug)) fail(`${label}: bad slug ${JSON.stringify(item.slug)}`);
    else if (seen.has(item.slug)) fail(`${label}: slug "${item.slug}" is used twice`);
    seen.add(item.slug);
  }
  return seen;
}

function checkText(value, where) {
  if (value === null || value === undefined) return;
  const ok = typeof value === "object" && ["sr", "en"].every((k) => value[k] === null || typeof value[k] === "string");
  if (!ok) fail(`${where}: must be null or { sr, en }`);
}

function checkPlace(p, areas) {
  const at = `place "${p.slug}"`;
  for (const key of ["name", "address", "mapsUrl", "placeType", "neighborhood", "areaSlug"]) {
    if (typeof p[key] !== "string" || !p[key]) fail(`${at}: "${key}" is missing`);
  }
  if (typeof p.lat !== "number" || typeof p.lng !== "number") {
    fail(`${at}: coordinates are missing (the Google Maps link must contain query=lat,lng)`);
  } else if (p.lat < BOX.latMin || p.lat > BOX.latMax || p.lng < BOX.lngMin || p.lng > BOX.lngMax) {
    fail(`${at}: coordinates ${p.lat}, ${p.lng} are outside Belgrade`);
  }
  if (typeof p.mapsUrl === "string" && !p.mapsUrl.startsWith("https://")) fail(`${at}: mapsUrl must start with https://`);
  if (areas !== null && typeof p.areaSlug === "string" && !areas.includes(`slug: "${p.areaSlug}"`)) {
    fail(`${at}: area "${p.areaSlug}" is not in src/data/areas.ts (re-run the import)`);
  }
  // A budget is published only when the owners typed their own figure ("owners"); otherwise all three are null.
  const hasBudget = p.budgetForTwoRsd !== null || p.budgetBand !== null || p.budgetSource !== null;
  if (hasBudget) {
    if (p.budgetSource !== "owners") fail(`${at}: a budget needs budgetSource "owners" (only figures the owners typed may be published)`);
    if (!Number.isInteger(p.budgetForTwoRsd) || p.budgetForTwoRsd < 0) fail(`${at}: budgetForTwoRsd must be a whole number of dinars`);
    if (!["Free", "Under 2,000", "2,000-4,000", "4,000-7,000", "7,000+"].includes(p.budgetBand)) fail(`${at}: unknown budgetBand`);
  }
  if ("budgetIsEstimate" in p) fail(`${at}: budgetIsEstimate no longer exists (re-run the import)`);
  checkText(p.take, `${at}: take`);
  checkText(p.order, `${at}: order`);
  if (p.hours !== null) {
    if (typeof p.hours !== "object" || typeof p.hours.text !== "string") fail(`${at}: hours must be null or { text, verified }`);
    else if (!isIsoDate(p.hours.verified)) fail(`${at}: opening hours need a valid "checked on" date (YYYY-MM-DD)`);
  }
  if (![null, "required", "recommended", "none"].includes(p.reservation)) fail(`${at}: unknown reservation value`);
  if (![null, true, false].includes(p.lgbtFriendly)) fail(`${at}: lgbtFriendly must be true, false or null`);
  if (p.lgbtFriendly === true && !(typeof p.lgbtBasis === "string" && p.lgbtBasis.trim())) {
    fail(`${at}: marked LGBT-friendly without a stated basis`);
  }
  if (![null, true, false].includes(p.independent)) fail(`${at}: independent must be true, false or null`);
  if (p.photo !== null) {
    if (typeof p.photo !== "object" || typeof p.photo.file !== "string" || !p.photo.file) {
      fail(`${at}: photo must be null or { file, source, credit }`);
    } else {
      if (!["own", "venue"].includes(p.photo.source)) fail(`${at}: photo has no source (must be "own" or "venue")`);
      if (/[\\/]/.test(p.photo.file)) fail(`${at}: photo file must be a plain file name`);
      else if (!existsSync(join(root, "public", "photos", p.photo.file))) fail(`${at}: photo file public/photos/${p.photo.file} does not exist`);
    }
  }
  if (typeof p.sponsored !== "boolean") fail(`${at}: sponsored must be true or false`);
}

function checkRoute(r, placeSlugs) {
  const at = `route "${r.slug}"`;
  if (!Number.isInteger(r.no)) fail(`${at}: route number is missing`);
  if (!r.title || typeof r.title.sr !== "string" || !r.title.sr || typeof r.title.en !== "string" || !r.title.en) {
    fail(`${at}: needs a title in both languages`);
  }
  checkText(r.blurb, `${at}: blurb`);
  const stops = Array.isArray(r.stops) ? r.stops : [];
  if (stops.length < 2) fail(`${at}: needs at least two stops`);
  for (const stop of stops) if (!placeSlugs.has(stop)) fail(`${at}: stop "${stop}" is not a published place`);
  if (!Array.isArray(r.legsM) || r.legsM.length !== Math.max(0, stops.length - 1)) fail(`${at}: walking legs do not match the stops`);
  if (typeof r.crossesRiver !== "boolean") fail(`${at}: crossesRiver must be true or false`);
  else if (r.crossesRiver && r.walkMin !== null) fail(`${at}: crosses the river, so walkMin must be null`);
  else if (!r.crossesRiver && !(typeof r.walkMin === "number" && r.walkMin > 0)) fail(`${at}: walkMin is missing`);
  else if (!r.crossesRiver) {
    // The total must be the sum of the minutes shown for each leg (same rounding as the site: 80 m per minute, at least 1).
    const sum = r.legsM.reduce((total, m) => total + Math.max(1, Math.round(m / 80)), 0);
    if (r.walkMin !== sum) fail(`${at}: walkMin ${r.walkMin} is not the sum of its legs (${sum})`);
  }
}

try {
  const places = load("places.json");
  const routes = load("routes.json");
  const areasPath = join(root, "src", "data", "areas.ts");
  const areas = existsSync(areasPath) ? readFileSync(areasPath, "utf8") : null;
  if (areas === null) fail("areas.ts: file is missing (run the import, see README)");

  const placeSlugs = checkSlugs(places, "places.json");
  checkSlugs(routes, "routes.json");
  places.forEach((p) => {
    scan(p, `place "${p.slug}"`);
    checkPlace(p, areas);
  });
  routes.forEach((r) => {
    scan(r, `route "${r.slug}"`);
    checkRoute(r, placeSlugs);
  });

  if (problems.length === 0) {
    console.log(`check-data: OK (${places.length} places, ${routes.length} routes)`);
  }
} catch (error) {
  fail(`the check itself crashed: ${error && error.stack ? error.stack : error}`);
}

if (problems.length > 0) {
  console.error(`\ncheck-data: ${problems.length} problem(s) in src/data. The build is stopped so they cannot go live.\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error("\nHow to fix: correct the Excel file, run scripts/import_places.py again (see README), then build again.\n");
  process.exit(1);
}
