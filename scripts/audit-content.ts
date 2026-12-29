import { readFile } from "node:fs/promises";
import path from "node:path";

async function main() {
  const briefs = JSON.parse(
    await readFile(path.join(process.cwd(), "content/briefs/editorial-calendar.json"), "utf8"),
  ) as { topics: unknown[] };
  console.log(`Editorial briefs: ${briefs.topics.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
