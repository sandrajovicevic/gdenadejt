import { describe, expect, it } from "vitest";
import { jsonLdScript } from "@/lib/seo";

describe("jsonLdScript", () => {
  it("cannot be broken out of a <script> element", () => {
    const out = jsonLdScript({ name: "</script><script>alert(1)</script> & <!--" });
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(out).not.toContain("&");
  });

  it("still parses back to the original data", () => {
    const data = { name: "a < b & c > d", list: [1, 2, 3] };
    expect(JSON.parse(jsonLdScript(data))).toEqual(data);
  });

  it("escapes the JavaScript line separators", () => {
    const out = jsonLdScript({ x: "a\u2028b\u2029c" });
    expect(out).not.toContain("\u2028");
    expect(out).not.toContain("\u2029");
  });
});
