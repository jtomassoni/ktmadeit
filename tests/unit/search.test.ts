import { describe, expect, it } from "vitest";
import {
  articleMatchesQuery,
  normalizeSearchQuery,
  productMatchesQuery,
} from "@/lib/search";

const spatula = {
  name: "Everyday spatula",
  shortDescription: "A useful kitchen spatula.",
  fullDescription: "Handmade in the woodshop.",
  category: { name: "Handmade Goods", slug: "woodworking" },
  maker: { name: "James" },
};

describe("search", () => {
  it("normalizes extra spaces", () => {
    expect(normalizeSearchQuery("  chocolate   chip ")).toBe("chocolate chip");
  });

  it("matches products by name, category, or maker", () => {
    expect(productMatchesQuery(spatula, "spatula")).toBe(true);
    expect(productMatchesQuery(spatula, "woodworking")).toBe(true);
    expect(productMatchesQuery(spatula, "james")).toBe(true);
    expect(productMatchesQuery(spatula, "cookie")).toBe(false);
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
