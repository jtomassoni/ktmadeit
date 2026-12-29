import { SimplePage } from "@/components/storefront/simple-page";

export const metadata = { title: "Our Story" };

export default function AboutPage() {
  return (
    <SimplePage title="Our Story">
      <p>Who made those cookies?</p>
      <p>Katie did.</p>
      <p>
        That&apos;s the whole story behind the name. The wooden spatulas take a
        little more explaining.
      </p>
      <p>
        Katie bakes. James makes wooden kitchen goods. The shop is small, local,
        and still getting started in Denver.
      </p>
    </SimplePage>
  );
}
