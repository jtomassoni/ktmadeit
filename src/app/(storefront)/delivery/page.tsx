import { SimplePage } from "@/components/storefront/simple-page";

export const metadata = { title: "Delivery" };

export default function DeliveryPage() {
  return (
    <SimplePage title="Delivery">
      <p>Cookie orders can be delivered locally in eligible Denver metro ZIP codes.</p>
      <p>
        When a craft fair is confirmed on the calendar, cookies and handmade goods
        can also be picked up at that event.
      </p>
      <p>Handmade wooden goods ship within the United States.</p>
    </SimplePage>
  );
}
