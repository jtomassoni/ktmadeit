import { getBusinessSettings } from "@/lib/settings";

export async function isDeliverableZip(zip: string) {
  const settings = await getBusinessSettings();
  if (!settings.delivery.zipCodes.length) return false;
  return settings.delivery.zipCodes.includes(zip.trim());
}

export function isUsState(state: string) {
  return /^[A-Z]{2}$/.test(state.trim().toUpperCase());
}

export function calculateDeliveryFee(options: {
  merchandiseCents: number;
  feeCents: number;
  freeThreshold: number | null;
}) {
  if (
    options.freeThreshold !== null &&
    options.merchandiseCents >= options.freeThreshold
  ) {
    return 0;
  }
  return options.feeCents;
}

export function calculateShippingFee(options: {
  merchandiseCents: number;
  flatRateCents: number;
  freeThreshold: number | null;
}) {
  if (
    options.freeThreshold !== null &&
    options.merchandiseCents >= options.freeThreshold
  ) {
    return 0;
  }
  return options.flatRateCents;
}
