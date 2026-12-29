import { mkdir, readdir, rename } from "node:fs/promises";
import path from "node:path";

async function main() {
  const incoming = path.join(process.cwd(), "incoming-photos");
  const files = (await readdir(incoming)).filter((name) => name !== ".gitkeep");
  if (!files.length) {
    console.log("No incoming photos found. Drop files into incoming-photos/ using the manifest filenames.");
    return;
  }

  for (const file of files) {
    const destinationDir = path.join(process.cwd(), "public/images/incoming");
    await mkdir(destinationDir, { recursive: true });
    await rename(path.join(incoming, file), path.join(destinationDir, file));
    console.log(`Moved ${file} to public/images/incoming/${file}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
