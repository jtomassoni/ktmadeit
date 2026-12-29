import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";

describe("image assets", () => {
  it("includes the required homepage hero", async () => {
    const source = JSON.parse(
      await readFile("content/image-prompts/assets.json", "utf8"),
    ) as { assets: Array<{ filename: string; prompt: string }> };
    const hero = source.assets.find((asset) => asset.filename === "home-counter-wide.webp");
    expect(hero).toBeTruthy();
    expect(hero?.prompt.length).toBeGreaterThan(80);
  });
});
