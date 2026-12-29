"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        message: form.get("message"),
      }),
    });
    setMessage(response.ok ? "Thanks. We got your note." : "Please try again.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-3">
      <Input name="name" required placeholder="Name" aria-label="Name" />
      <Input name="email" type="email" required placeholder="Email" aria-label="Email" />
      <Textarea name="message" required placeholder="Message" aria-label="Message" />
      <Button type="submit">Send</Button>
      {message ? <p className="text-sm">{message}</p> : null}
    </form>
  );
}
