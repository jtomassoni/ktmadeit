import { describe, expect, it } from "vitest";
import {
  formatDenverDateTimeLocal,
  isPickupMarket,
  parseDenverDateTimeLocal,
  parseMarketInput,
} from "@/lib/markets/shared";

describe("craft fair records", () => {
  it("requires a name, venue, and a later end time", () => {
    expect(() =>
      parseMarketInput({
        name: "",
        venue: "City park",
        startsAt: "2027-06-12T09:00",
        endsAt: "2027-06-12T14:00",
        status: "DRAFT",
      }),
    ).toThrow(/name/i);

    expect(() =>
      parseMarketInput({
        name: "June fair",
        venue: "",
        startsAt: "2027-06-12T09:00",
        endsAt: "2027-06-12T14:00",
        status: "DRAFT",
      }),
    ).toThrow(/venue/i);

    expect(() =>
      parseMarketInput({
        name: "June fair",
        venue: "City park",
        startsAt: "2027-06-12T14:00",
        endsAt: "2027-06-12T09:00",
        status: "CONFIRMED",
      }),
    ).toThrow(/end time/i);
  });

  it("stores Denver local times without shifting the clock", () => {
    const startsAt = parseDenverDateTimeLocal("2027-06-12T09:00");
    expect(formatDenverDateTimeLocal(startsAt)).toBe("2027-06-12T09:00");
    const winter = parseDenverDateTimeLocal("2027-01-09T10:30");
    expect(formatDenverDateTimeLocal(winter)).toBe("2027-01-09T10:30");
  });

  it("offers pickup only for confirmed, upcoming, non-demo fairs", () => {
    const now = new Date("2027-06-01T12:00:00.000Z");
    const upcoming = {
      status: "CONFIRMED",
      offersPickup: true,
      isDemo: false,
      endsAt: new Date("2027-06-12T20:00:00.000Z"),
    };

    expect(isPickupMarket(upcoming, now)).toBe(true);
    expect(isPickupMarket({ ...upcoming, status: "DRAFT" }, now)).toBe(false);
    expect(isPickupMarket({ ...upcoming, offersPickup: false }, now)).toBe(false);
    expect(isPickupMarket({ ...upcoming, isDemo: true }, now)).toBe(false);
    expect(
      isPickupMarket({ ...upcoming, endsAt: new Date("2027-05-01T20:00:00.000Z") }, now),
    ).toBe(false);
  });
});
