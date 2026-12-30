import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type Asset = {
  id: string;
  name: string;
  location: string;
  path: string;
  filename: string;
  width: number;
  height: number;
  aspectRatio: string;
  priority: string;
  sourceType: string;
  alt: string;
  prompt: string;
};

async function main() {
  const source = JSON.parse(
    await readFile(path.join(process.cwd(), "content/image-prompts/assets.json"), "utf8"),
  ) as { assets: Asset[] };

  const prompts = [
    "# Katie Did photography prompts",
    "",
    "Paste the opening prompt into a new ChatGPT conversation, then upload reference photographs and generate one image at a time. Skip every asset marked CODE_GENERATED. Those social images are composed by the app from product photos, the wordmark, and brand type.",
    "",
    "## Master ChatGPT photography instructions",
    "",
    "Inspect any uploaded reference photographs first. Identify visible product characteristics and decide which photograph represents each product. Preserve the actual product appearance, including shape, color, thickness, toppings, texture, wood grain, construction, proportions, quantity, and packaging. Maintain a consistent editorial direction: soft natural daylight, neutral white balance, cream textiles, natural wood, muted forest green and terracotta accents, realistic contact shadows, and believable domestic or workshop settings. Generate one photograph at a time. Do not invent features hidden from view. If a required reference photograph is missing, say so and stop. Never create fictional photographs of Katie, James, customers, or craft fair attendance. Never imply that a generated kitchen or shop is the business's actual production facility.",
    "",
    "## Individual prompts",
    "",
  ];

  const manifest = [
    "# Image manifest",
    "",
    "| ID | Filename | Size | Location | Source | Priority |",
    "| --- | --- | --- | --- | --- | --- |",
  ];

  for (const asset of source.assets) {
    prompts.push(`### ${asset.name}`);
    prompts.push("");
    prompts.push(`- ID: ${asset.id}`);
    prompts.push(`- File: ${asset.filename}`);
    prompts.push(`- Path: ${asset.path}`);
    prompts.push(`- Size: ${asset.width}x${asset.height}`);
    prompts.push(`- Source: ${asset.sourceType}`);
    prompts.push(`- Alt: ${asset.alt}`);
    prompts.push("");
    prompts.push(asset.prompt);
    prompts.push("");
    manifest.push(
      `| ${asset.id} | ${asset.filename} | ${asset.width}x${asset.height} | ${asset.location} | ${asset.sourceType} | ${asset.priority} |`,
    );
  }

  prompts.push("## Authentic photography checklist");
  prompts.push("");
  prompts.push("- Katie's portrait: real photograph only");
  prompts.push("- James's portrait: real photograph only");
  prompts.push("- Katie preparing cookies: real photograph only");
  prompts.push("- James working in the woodshop: real photograph only");
  prompts.push("- Actual craft fair booth: real photograph only");
  prompts.push("- Actual packaging: real photograph only");
  prompts.push("- Actual product quantity: real photograph only");
  prompts.push("- Product measurement demonstrations: real photograph only");
  prompts.push("");
  prompts.push("## Stock photography notes");
  prompts.push("");
  prompts.push("Search terms: editorial bakery counter morning light; hardwood workbench hand tools; parchment baking tray; outdoor market canvas tents; kraft paper gift wrap.");
  prompts.push("Record photographer, source URL, license, download date, and commercial usage permissions. Do not download arbitrary search-result images.");

  await mkdir(path.join(process.cwd(), "docs"), { recursive: true });
  await writeFile(path.join(process.cwd(), "docs/IMAGE_PROMPTS.md"), prompts.join("\n"));
  await writeFile(path.join(process.cwd(), "docs/IMAGE_MANIFEST.md"), manifest.join("\n"));
  console.log(`Wrote prompts for ${source.assets.length} assets`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
