import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import {
  catalogProductImagePath,
  resolveMeetKatiePhoto,
} from "../../src/lib/images";

describe("image assets", () => {
  it("includes the required homepage hero", async () => {
    const source = JSON.parse(
      await readFile("content/image-prompts/assets.json", "utf8"),
    ) as { assets: Array<{ filename: string; prompt: string }> };
    const hero = source.assets.find((asset) => asset.filename === "home-counter-wide.webp");
    expect(hero).toBeTruthy();
    expect(hero?.prompt.length).toBeGreaterThan(80);
  });

  it("uses the placeholder portrait when no Katie photo is set", () => {
    expect(resolveMeetKatiePhoto("")).toBe("/images/homepage/meet-katie.webp");
  });

  it("maps catalog products to the generated product photos", () => {
    expect(
      catalogProductImagePath({
        sku: "WD-SPAT1",
        slug: "everyday-spatula",
        categorySlug: "woodworking",
      }),
    ).toBe("/images/editorial/lifestyle-spatula.webp");
    expect(
      catalogProductImagePath({
        sku: "WD-PHONE1",
        slug: "phone-stand",
        categorySlug: "woodworking",
      }),
    ).toBe("/images/editorial/lifestyle-phone-stand.webp");
    expect(
      catalogProductImagePath({
        sku: "WD-TAB1",
        slug: "tablet-recipe-stand",
        categorySlug: "woodworking",
      }),
    ).toBe("/images/editorial/lifestyle-tablet-stand.webp");
    expect(
      catalogProductImagePath({
        sku: "CK-CHIP12",
        slug: "chocolate-chip-dozen",
        categorySlug: "cookies",
      }),
    ).toBe("/images/products/chocolate-chip-dozen.webp");
    expect(
      catalogProductImagePath({
        sku: "CK-SNICK12",
        slug: "snickerdoodle-dozen",
        categorySlug: "cookies",
      }),
    ).toBe("/images/products/snickerdoodle-dozen.webp");
    expect(
      catalogProductImagePath({
        sku: "CK-SNICK1",
        slug: "snickerdoodle-cookie",
        categorySlug: "cookies",
      }),
    ).toBe("/images/products/snickerdoodle-single.webp");
    expect(
      catalogProductImagePath({
        sku: "CK-SNICK6",
        slug: "snickerdoodle-half-dozen",
        categorySlug: "cookies",
      }),
    ).toBe("/images/products/snickerdoodle-half-dozen.webp");
    expect(
      catalogProductImagePath({
        sku: "CK-HOLIDAY",
        slug: "holiday-cookie-bundle",
        categorySlug: "cookies",
      }),
    ).toBe("/images/products/product-holiday-bundle-main.webp");
    expect(
      catalogProductImagePath({
        sku: "CK-SNOW",
        slug: "snowflake-cookie",
        categorySlug: "cookies",
      }),
    ).toBe("/images/products/product-snowflake-main.webp");
  });
});
