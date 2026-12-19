import { describe, expect, it } from "vitest";
import { photoSrc, walkingMetres, walkingMinutes } from "@/lib/public";

const kalemegdan = { lat: 44.8231, lng: 20.4501 };
const knezMihailova = { lat: 44.8185, lng: 20.4542 };

describe("walkingMetres", () => {
  it("is zero for the same point", () => {
    expect(walkingMetres(kalemegdan, kalemegdan)).toBe(0);
  });

  it("is symmetric", () => {
    expect(walkingMetres(kalemegdan, knezMihailova)).toBe(walkingMetres(knezMihailova, kalemegdan));
  });

  it("applies the 1.3 street factor to the straight line (about 111 km per degree of latitude)", () => {
    const a = { lat: 44.8, lng: 20.4 };
    const b = { lat: 44.801, lng: 20.4 }; // 0.001 degrees north, about 111 m
    expect(walkingMetres(a, b)).toBe(Math.round(111.32 * 1.3));
  });

  it("gives a plausible short walk across the old town", () => {
    const m = walkingMetres(kalemegdan, knezMihailova);
    expect(m).toBeGreaterThan(300);
    expect(m).toBeLessThan(1000);
  });
});

describe("walkingMinutes", () => {
  it("never goes below one minute", () => {
    expect(walkingMinutes(0)).toBe(1);
    expect(walkingMinutes(10)).toBe(1);
  });

  it("uses 80 metres per minute", () => {
    expect(walkingMinutes(800)).toBe(10);
    expect(walkingMinutes(840)).toBe(11);
  });
});

describe("photoSrc", () => {
  it("encodes the file name", () => {
    expect(photoSrc({ file: "kafa u gradu.jpg", source: "own", credit: null })).toBe("/photos/kafa%20u%20gradu.jpg");
  });
});
