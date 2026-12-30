"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDenverDateTimeLocal, type MarketStatus } from "@/lib/markets/shared";

type MarketEditorMarket = {
  id: string;
  name: string;
  venue: string;
  address: string;
  city: string;
  startsAt: string;
  endsAt: string;
  hours: string;
  boothNumber: string | null;
  directionsUrl: string | null;
  organizerUrl: string | null;
  description: string;
  status: string;
  offersPickup: boolean;
};

export function MarketEditor({ market }: { market?: MarketEditorMarket }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(market ? `/api/admin/markets/${market.id}` : "/api/admin/markets", {
      method: market ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        venue: form.get("venue"),
        address: form.get("address"),
        city: form.get("city"),
        startsAt: form.get("startsAt"),
        endsAt: form.get("endsAt"),
        hours: form.get("hours"),
        boothNumber: form.get("boothNumber"),
        directionsUrl: form.get("directionsUrl"),
        organizerUrl: form.get("organizerUrl"),
        description: form.get("description"),
        status: form.get("status"),
        offersPickup: form.get("offersPickup") === "on",
      }),
    });
    const data = (await response.json()) as { error?: string; id?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error || "Could not save craft fair");
      return;
    }
    router.push(`/admin/markets/${data.id || market?.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-3">
      <Input name="name" required defaultValue={market?.name} placeholder="Craft fair name" />
      <Input name="venue" required defaultValue={market?.venue} placeholder="Venue" />
      <Input name="address" defaultValue={market?.address} placeholder="Street address" />
      <Input name="city" defaultValue={market?.city || "Denver"} placeholder="City" />
      <label className="block text-sm">
        Starts
        <Input
          className="mt-1"
          name="startsAt"
          type="datetime-local"
          required
          defaultValue={market ? formatDenverDateTimeLocal(new Date(market.startsAt)) : ""}
        />
      </label>
      <label className="block text-sm">
        Ends
        <Input
          className="mt-1"
          name="endsAt"
          type="datetime-local"
          required
          defaultValue={market ? formatDenverDateTimeLocal(new Date(market.endsAt)) : ""}
        />
      </label>
      <Input name="hours" defaultValue={market?.hours} placeholder="Hours, if you want them listed" />
      <Input name="boothNumber" defaultValue={market?.boothNumber || ""} placeholder="Booth number" />
      <Input name="directionsUrl" defaultValue={market?.directionsUrl || ""} placeholder="Directions link" />
      <Input name="organizerUrl" defaultValue={market?.organizerUrl || ""} placeholder="Organizer link" />
      <Textarea
        name="description"
        defaultValue={market?.description}
        placeholder="Notes customers should see"
      />
      <select
        name="status"
        defaultValue={(market?.status as MarketStatus) || "DRAFT"}
        className="h-10 w-full border px-3"
      >
        <option value="DRAFT">Draft</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="COMPLETED">Completed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="offersPickup" defaultChecked={market?.offersPickup ?? true} />
        Offer this craft fair as a pickup option
      </label>
      <p className="text-sm text-espresso/70">
        Customers can choose pickup only after the fair is confirmed and still upcoming.
      </p>
      <Button type="submit" disabled={pending}>
        Save craft fair
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </form>
  );
}
