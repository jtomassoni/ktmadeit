import { readFile } from "node:fs/promises";
import path from "node:path";

const required = ["title", "slug", "author", "category", "excerpt", "description", "status"];

async function main() {
  const files = [
    "meet-katie-did-denver.md",
    "how-many-cookies-for-a-party.md",
    "measure-phone-ipad-wooden-recipe-stand.md",
  ];
  for (const file of files) {
    const raw = await readFile(path.join(process.cwd(), "content/articles", file), "utf8");
    for (const key of required) {
      if (!raw.includes(`${key}:`)) {
        throw new Error(`${file} is missing ${key}`);
      }
    }
  }
  console.log("Article files look complete");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
