"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, consent }),
    });
    const data = (await response.json()) as { error?: string };
    setMessage(response.ok ? "You're on the list." : data.error || "Please try again.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 max-w-lg space-y-3">
      <Input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email address"
        aria-label="Email address"
      />
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          required
        />
        I agree to receive occasional emails from Katie Did.
      </label>
      <Button type="submit">Sign up</Button>
      {message ? <p className="text-sm">{message}</p> : null}
    </form>
  );
}
