import { describe, expect, it } from "vitest";
import {
  articleMatchesQuery,
  normalizeSearchQuery,
  productMatchesQuery,
} from "@/lib/search";

const cookie = {
  name: "Chocolate chip dozen",
  shortDescription: "A dozen chocolate chip cookies.",
  fullDescription: "Baked in Katie's kitchen.",
  category: { name: "Cookies", slug: "cookies" },
  maker: { name: "Katie" },
};

describe("search", () => {
  it("normalizes extra spaces", () => {
    expect(normalizeSearchQuery("  chocolate   chip ")).toBe("chocolate chip");
  });

  it("matches products by name, category, or maker", () => {
    expect(productMatchesQuery(cookie, "chocolate")).toBe(true);
    expect(productMatchesQuery(cookie, "cookies")).toBe(true);
    expect(productMatchesQuery(cookie, "katie")).toBe(true);
    expect(productMatchesQuery(cookie, "spatula")).toBe(false);
  });

  it("matches journal articles by title or excerpt", () => {
    expect(
      articleMatchesQuery(
        { title: "A Saturday market", excerpt: "Find us downtown." },
        "market",
      ),
    ).toBe(true);
    expect(
      articleMatchesQuery(
        { title: "A Saturday market", excerpt: "Find us downtown." },
        "spatula",
      ),
    ).toBe(false);
  });
});
