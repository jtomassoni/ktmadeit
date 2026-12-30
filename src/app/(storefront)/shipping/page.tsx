import { SimplePage } from "@/components/storefront/simple-page";

export const metadata = { title: "Shipping" };

export default function ShippingPage() {
  return (
    <SimplePage title="Shipping">
      <p>Wooden spatulas, phone stands, and tablet stands can ship within the United States.</p>
      <p>Cookies stay local. They are not shipped nationwide.</p>
      <p>When a craft fair is confirmed, cookies can be picked up at that event.</p>
    </SimplePage>
  );
}
