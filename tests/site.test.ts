import { describe, expect, it } from "vitest";
import { isStaticPage, languageAlternates, localePath, pageUrl, paths } from "@/lib/site";

describe("localePath", () => {
  it("prefixes the language and normalises slashes", () => {
    expect(localePath("sr")).toBe("/sr");
    expect(localePath("en", "/mesta/sentimenti/")).toBe("/en/mesta/sentimenti");
    expect(localePath("sr", "o-nama")).toBe("/sr/o-nama");
  });
});

describe("paths", () => {
  it("builds language-neutral paths", () => {
    expect(paths.home()).toBe("");
    expect(paths.place("sentimenti")).toBe("/mesta/sentimenti");
    expect(paths.route("vece-u-kinoteci")).toBe("/rute/vece-u-kinoteci");
    expect(paths.page("privatnost")).toBe("/privatnost");
  });
});

describe("isStaticPage", () => {
  it("accepts only the known pages", () => {
    expect(isStaticPage("o-nama")).toBe(true);
    expect(isStaticPage("admin")).toBe(false);
  });
});

describe("hreflang alternates", () => {
  it("lists both languages and points x-default to Serbian, with absolute URLs", () => {
    const alt = languageAlternates(paths.place("sentimenti"));
    expect(alt.sr).toBe(pageUrl("sr", "/mesta/sentimenti"));
    expect(alt.en).toBe(pageUrl("en", "/mesta/sentimenti"));
    expect(alt["x-default"]).toBe(alt.sr);
    expect(alt.sr).toMatch(/^https?:\/\//);
  });
});
