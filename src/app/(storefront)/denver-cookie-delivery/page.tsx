import { SimplePage } from "@/components/storefront/simple-page";
import { getBusinessSettings } from "@/lib/settings";

export const metadata = {
  title: "Denver Cookie Delivery",
  description:
    "Homemade cookie delivery in eligible Denver metro ZIP codes from Katie Did.",
};

export default async function DenverCookieDeliveryPage() {
  const settings = await getBusinessSettings();
  return (
    <SimplePage title="Denver cookie delivery">
      <p>
        Katie&apos;s cookies are for local delivery around Denver, or pickup at a
        confirmed craft fair. They are not shipped nationwide.
      </p>
      <p>
        Delivery ZIP codes, fees, and windows are set by the shop and will be
        listed here once they are confirmed.
      </p>
      {settings.delivery.zipCodes.length ? (
        <p>Current delivery ZIP codes: {settings.delivery.zipCodes.join(", ")}</p>
      ) : (
        <p>Delivery coverage is still being finalized.</p>
      )}
    </SimplePage>
  );
}
