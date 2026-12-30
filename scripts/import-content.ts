import { config } from "dotenv";
config({ path: ".env.local" });
import { readFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { blogPosts } from "../src/db/schema";

const files = [
  "meet-katie-did-denver.md",
  "how-many-cookies-for-a-party.md",
];

function parseFrontmatter(raw: string) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error("Missing frontmatter");
  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    data[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return { data, content: match[2].trim() };
}

async function main() {
  for (const file of files) {
    const raw = await readFile(path.join(process.cwd(), "content/articles", file), "utf8");
    const { data, content } = parseFrontmatter(raw);
    const existing = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.importKey, data.slug))
      .limit(1);
    if (existing[0]) {
      await db
        .update(blogPosts)
        .set({
          title: data.title,
          excerpt: data.excerpt,
          content: `<p>${content.replaceAll("\n\n", "</p><p>")}</p>`,
          seoTitle: data.title,
          seoDescription: data.description,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.importKey, data.slug));
      console.log(`Updated existing article ${data.slug}`);
      continue;
    }
    await db.insert(blogPosts).values({
      id: `post_${data.slug}`,
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      content: `<p>${content.replaceAll("\n\n", "</p><p>")}</p>`,
      status: "PENDING_REVIEW",
      importKey: data.slug,
      seoTitle: data.title,
      seoDescription: data.description,
    });
    console.log(`Imported ${data.slug}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
