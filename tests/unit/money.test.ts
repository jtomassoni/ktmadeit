import { describe, expect, it } from "vitest";
import { dollarsToCents, formatUsd } from "@/lib/money";
import { slugify } from "@/lib/ids";
import { canPurchaseCategory, checkoutEnabled } from "@/lib/settings";
import { calculateDeliveryFee } from "@/lib/fulfillment";

describe("money", () => {
  it("formats cents as USD", () => {
    expect(formatUsd(1800)).toBe("$18.00");
  });

  it("converts dollars to cents", () => {
    expect(dollarsToCents("18.50")).toBe(1850);
  });
});

describe("slugs", () => {
  it("creates a URL slug", () => {
    expect(slugify("Chocolate Chip Dozen")).toBe("chocolate-chip-dozen");
  });
});

describe("operating modes", () => {
  it("blocks checkout in prelaunch", () => {
    expect(checkoutEnabled("PRELAUNCH")).toBe(false);
    expect(canPurchaseCategory("COOKIES_PAUSED", "cookies")).toBe(false);
    expect(canPurchaseCategory("COOKIES_PAUSED", "woodworking")).toBe(true);
  });
});

describe("delivery fees", () => {
  it("waives the fee at the free threshold", () => {
    expect(
      calculateDeliveryFee({
        merchandiseCents: 4000,
        feeCents: 800,
        freeThreshold: 4000,
      }),
    ).toBe(0);
  });
});
