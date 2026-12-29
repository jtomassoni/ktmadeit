import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { hasBlob } from "@/lib/env";

export async function saveUpload(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();
  const output = await image.webp({ quality: 82 }).toBuffer();
  const filename = `${crypto.randomUUID()}.webp`;

  if (hasBlob()) {
    const blob = await put(`products/${filename}`, output, {
      access: "public",
      contentType: "image/webp",
    });
    return { url: blob.url, width: metadata.width, height: metadata.height };
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), output);
  return {
    url: `/uploads/${filename}`,
    width: metadata.width,
    height: metadata.height,
  };
}
