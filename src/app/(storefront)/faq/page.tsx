import { SimplePage } from "@/components/storefront/simple-page";

export const metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <SimplePage title="FAQ">
      <p>Cookies are baked in small batches and delivered locally around Denver.</p>
      <p>
        If a craft fair is confirmed, you can choose that event as a pickup option
        at checkout.
      </p>
      <p>Cookies are not shipped nationwide.</p>
      <p>If a product is sold out, it will say so. We do not invent scarcity.</p>
    </SimplePage>
  );
}
