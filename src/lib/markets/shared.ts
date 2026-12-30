export const MARKET_STATUSES = ["DRAFT", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
export type MarketStatus = (typeof MARKET_STATUSES)[number];

export const MARKET_TIME_ZONE = "America/Denver";

function pad(value: string) {
  return value.padStart(2, "0");
}

export function formatDenverDateTimeLocal(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: MARKET_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${lookup.year}-${lookup.month}-${lookup.day}T${pad(lookup.hour || "00")}:${pad(lookup.minute || "00")}`;
}

function denverOffsetMs(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: MARKET_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(lookup.year),
    Number(lookup.month) - 1,
    Number(lookup.day),
    Number(lookup.hour) % 24,
    Number(lookup.minute),
    Number(lookup.second),
  );
  return asUtc - date.getTime();
}

export function parseDenverDateTimeLocal(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    throw new Error("Enter a valid date and time.");
  }
  const utcGuess = new Date(`${value}:00.000Z`);
  if (Number.isNaN(utcGuess.getTime())) {
    throw new Error("Enter a valid date and time.");
  }
  const firstOffset = denverOffsetMs(utcGuess);
  let result = new Date(utcGuess.getTime() - firstOffset);
  const secondOffset = denverOffsetMs(result);
  if (secondOffset !== firstOffset) {
    result = new Date(utcGuess.getTime() - secondOffset);
  }
  return result;
}

export function formatMarketWhen(startsAt: Date, endsAt: Date) {
  const date = startsAt.toLocaleDateString("en-US", {
    timeZone: MARKET_TIME_ZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const startTime = startsAt.toLocaleTimeString("en-US", {
    timeZone: MARKET_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  });
  const endTime = endsAt.toLocaleTimeString("en-US", {
    timeZone: MARKET_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date}, ${startTime}–${endTime}`;
}

export function isMarketStatus(value: string): value is MarketStatus {
  return MARKET_STATUSES.includes(value as MarketStatus);
}

export type MarketPickupFields = {
  status: string;
  offersPickup: boolean;
  isDemo: boolean;
  endsAt: Date;
};

export function isPickupMarket(market: MarketPickupFields, now = new Date()) {
  return (
    market.status === "CONFIRMED" &&
    market.offersPickup &&
    !market.isDemo &&
    market.endsAt.getTime() >= now.getTime()
  );
}

export type MarketInput = {
  name: string;
  venue: string;
  address: string;
  city: string;
  startsAt: Date;
  endsAt: Date;
  hours: string;
  boothNumber: string;
  directionsUrl: string;
  organizerUrl: string;
  description: string;
  status: MarketStatus;
  offersPickup: boolean;
};

export type PickupMarket = {
  id: string;
  name: string;
  slug: string;
  venue: string;
  address: string;
  city: string;
  startsAt: string;
  endsAt: string;
  hours: string;
  boothNumber: string | null;
  label: string;
};

export type MarketRecordLike = {
  name: string;
  venue: string;
  address: string;
  city: string;
  startsAt: Date;
  endsAt: Date;
  hours: string;
  boothNumber: string | null;
};

export function parseMarketInput(raw: Record<string, unknown>): MarketInput {
  const name = String(raw.name || "").trim();
  const venue = String(raw.venue || "").trim();
  const city = String(raw.city || "Denver").trim() || "Denver";
  const status = String(raw.status || "DRAFT");
  if (!name) throw new Error("Enter a craft fair name.");
  if (!venue) throw new Error("Enter the venue.");
  if (!isMarketStatus(status)) throw new Error("Choose a valid status.");

  const startsAt =
    raw.startsAt instanceof Date
      ? raw.startsAt
      : parseDenverDateTimeLocal(String(raw.startsAt || ""));
  const endsAt =
    raw.endsAt instanceof Date
      ? raw.endsAt
      : parseDenverDateTimeLocal(String(raw.endsAt || ""));
  if (endsAt.getTime() <= startsAt.getTime()) {
    throw new Error("The end time must be after the start time.");
  }

  return {
    name,
    venue,
    address: String(raw.address || "").trim(),
    city,
    startsAt,
    endsAt,
    hours: String(raw.hours || "").trim(),
    boothNumber: String(raw.boothNumber || "").trim(),
    directionsUrl: String(raw.directionsUrl || "").trim(),
    organizerUrl: String(raw.organizerUrl || "").trim(),
    description: String(raw.description || "").trim(),
    status,
    offersPickup:
      raw.offersPickup === undefined
        ? true
        : raw.offersPickup === true || raw.offersPickup === "on" || raw.offersPickup === "true",
  };
}
