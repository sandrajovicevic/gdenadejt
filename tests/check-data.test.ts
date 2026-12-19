import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Runs scripts/check_data.mjs against throw-away copies of the data to prove that bad data stops the build.
const repo = process.cwd();
let tmp: string;

type Rec = Record<string, unknown>;
const read = (file: string): Rec[] => JSON.parse(readFileSync(join(repo, "src/data", file), "utf8"));

function run(mutate?: (places: Rec[], routes: Rec[]) => void) {
  const root = mkdtempSync(join(tmp, "case-"));
  mkdirSync(join(root, "src/data"), { recursive: true });
  mkdirSync(join(root, "public/photos"), { recursive: true });
  cpSync(join(repo, "src/data/areas.ts"), join(root, "src/data/areas.ts"));
  const places = read("places.json");
  const routes = read("routes.json");
  mutate?.(places, routes);
  writeFileSync(join(root, "src/data/places.json"), JSON.stringify(places));
  writeFileSync(join(root, "src/data/routes.json"), JSON.stringify(routes));
  const result = spawnSync("node", [join(repo, "scripts/check_data.mjs")], {
    env: { ...process.env, CHECK_DATA_ROOT: root },
    encoding: "utf8",
  });
  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), "check-data-"));
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe("check_data.mjs", () => {
  it("passes on the real data", () => {
    const r = run();
    expect(r.out).toContain("check-data: OK");
    expect(r.code).toBe(0);
  });

  it("stops the build for coordinates outside Belgrade", () => {
    const r = run((places) => {
      places[0].lat = 48.85;
      places[0].lng = 2.35;
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain("outside Belgrade");
  });

  it("stops the build for a duplicate slug", () => {
    const r = run((places) => {
      places[1].slug = places[0].slug;
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain("used twice");
  });

  it("stops the build for an LGBT-friendly place without a stated basis", () => {
    const r = run((places) => {
      places[0].lgbtFriendly = true;
      places[0].lgbtBasis = null;
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain("without a stated basis");
  });

  it("stops the build for a route that points to a missing place", () => {
    const r = run((_places, routes) => {
      (routes[0].stops as string[])[0] = "no-such-place";
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain("is not a published place");
  });

  it("stops the build for opening hours without a checked date", () => {
    const r = run((places) => {
      places[0].hours = { text: "9-17", verified: "yesterday" };
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain("checked on");
  });

  it("stops the build for a placeholder or a Google-derived field", () => {
    const r = run((places) => {
      places[0].take = { sr: "TBD", en: null };
      places[1].googleRating = 4.6;
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain('placeholder "TBD"');
    expect(r.out).toContain("not allowed in published data");
  });

  it("stops the build for a budget the owners did not type", () => {
    const r = run((places) => {
      places[0].budgetForTwoRsd = 3000;
      places[0].budgetBand = "2,000-4,000";
      places[0].budgetSource = null;
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain("budgetSource");
  });
});
