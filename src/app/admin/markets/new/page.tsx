import { requireAdmin } from "@/lib/auth/session";
import { MarketEditor } from "@/components/admin/market-editor";

export default async function NewMarketPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-heading text-4xl">Add craft fair</h1>
      <MarketEditor />
    </div>
  );
}
