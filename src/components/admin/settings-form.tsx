"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { BusinessSettings } from "@/lib/settings";

export function SettingsForm({ settings }: { settings: BusinessSettings }) {
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: form.get("mode"),
        announcement: form.get("announcement"),
        meetKatie: form.get("meetKatie"),
        zipCodes: String(form.get("zipCodes") || "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      }),
    });
    setMessage(response.ok ? "Saved." : "Could not save settings.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-3">
      <select name="mode" defaultValue={settings.mode} className="h-10 w-full border px-3">
        <option value="PRELAUNCH">Prelaunch</option>
        <option value="OPEN">Open</option>
        <option value="COOKIES_PAUSED">Cookies paused</option>
        <option value="WOODSHOP_PAUSED">Woodshop paused</option>
        <option value="VACATION">Vacation</option>
      </select>
      <Input name="announcement" defaultValue={settings.homepage.announcement} placeholder="Announcement" />
      <Textarea name="meetKatie" defaultValue={settings.homepage.meetKatie} />
      <Input
        name="zipCodes"
        defaultValue={settings.delivery.zipCodes.join(", ")}
        placeholder="Delivery ZIP codes, comma separated"
      />
      <Button type="submit">Save settings</Button>
      {message ? <p className="text-sm">{message}</p> : null}
    </form>
  );
}
