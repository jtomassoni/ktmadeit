import { ContactForm } from "@/components/storefront/contact-form";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-heading text-4xl">Contact</h1>
      <p className="mt-3 text-espresso/80">
        Questions about an order, a market, or a custom cookie box? Send a note.
      </p>
      <ContactForm />
    </div>
  );
}
