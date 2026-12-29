"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ArticleEditor({
  post,
}: {
  post: { id: string; title: string; excerpt: string; content: string; status: string };
}) {
  const [message, setMessage] = useState("");

  async function save(status?: string) {
    const title = (document.getElementById("title") as HTMLInputElement).value;
    const excerpt = (document.getElementById("excerpt") as HTMLTextAreaElement).value;
    const content = (document.getElementById("content") as HTMLTextAreaElement).value;
    const response = await fetch(`/api/admin/blog/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, excerpt, content, status: status || post.status }),
    });
    setMessage(response.ok ? "Saved." : "Could not save.");
  }

  return (
    <div className="mt-6 space-y-3">
      <Input id="title" defaultValue={post.title} />
      <Textarea id="excerpt" defaultValue={post.excerpt} />
      <Textarea id="content" defaultValue={post.content} className="min-h-64" />
      <div className="flex gap-2">
        <Button type="button" onClick={() => save()}>
          Save
        </Button>
        <Button type="button" variant="outline" onClick={() => save("PUBLISHED")}>
          Approve and publish
        </Button>
      </div>
      {message ? <p className="text-sm">{message}</p> : null}
    </div>
  );
}
