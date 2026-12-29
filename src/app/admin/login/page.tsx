"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("jtomassoni@gmail.com");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: "/admin",
    });
    setMessage(
      error
        ? error.message || "Could not send a sign-in link."
        : "Check the local mail outbox or the terminal for your sign-in link.",
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-heading text-4xl">Admin sign in</h1>
      <p className="mt-3 text-sm text-espresso/75">
        Enter an authorized email. We will send a magic link. No password.
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <Input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <Button type="submit">Email me a link</Button>
      </form>
      {message ? <p className="mt-4 text-sm">{message}</p> : null}
    </div>
  );
}
