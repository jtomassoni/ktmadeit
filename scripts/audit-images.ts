import { access, readFile } from "node:fs/promises";
import path from "node:path";

type Asset = {
  id: string;
  filename: string;
  path: string;
  width: number;
  height: number;
  alt: string;
};

async function exists(filePath: string) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const source = JSON.parse(
    await readFile(path.join(process.cwd(), "content/image-prompts/assets.json"), "utf8"),
  ) as { assets: Asset[] };

  const missing: string[] = [];
  const present: string[] = [];
  const missingAlt: string[] = [];

  for (const asset of source.assets) {
    if (!asset.alt) missingAlt.push(asset.id);
    const filePath = path.join(process.cwd(), asset.path);
    if (await exists(filePath)) present.push(asset.filename);
    else missing.push(asset.filename);
  }

  console.log(`Required assets: ${source.assets.length}`);
  console.log(`Existing assets: ${present.length}`);
  console.log(`Missing assets: ${missing.length}`);
  if (missing.length) console.log(missing.map((name) => `- ${name}`).join("\n"));
  if (missingAlt.length) console.log(`Missing alternative text: ${missingAlt.join(", ")}`);
  console.log("Placeholder mode: branded fallbacks are used when files are missing.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
