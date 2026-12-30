import { describe, expect, it } from "vitest";
import { isSocialFormat, SOCIAL_SIZES } from "@/lib/social-image";

describe("social images", () => {
  it("uses the photography-library sizes", () => {
    expect(SOCIAL_SIZES.og).toEqual({ width: 1200, height: 630 });
    expect(SOCIAL_SIZES.square).toEqual({ width: 1080, height: 1080 });
    expect(SOCIAL_SIZES.portrait).toEqual({ width: 1080, height: 1350 });
    expect(SOCIAL_SIZES.story).toEqual({ width: 1080, height: 1920 });
  });

  it("accepts only known formats", () => {
    expect(isSocialFormat("square")).toBe(true);
    expect(isSocialFormat("banner")).toBe(false);
  });
});
