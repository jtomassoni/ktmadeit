import { existsSync } from "node:fs";
import path from "node:path";

export function publicImageExists(relativePath: string): boolean {
  const cleaned = relativePath.replace(/^\//, "");
  return existsSync(path.join(process.cwd(), "public", cleaned));
}

export function resolvePublicImage(relativePath: string | null | undefined) {
  if (!relativePath) return null;
  if (relativePath.startsWith("http") || relativePath.startsWith("/uploads/")) {
    return relativePath;
  }
  const cleaned = relativePath.replace(/^\//, "");
  return publicImageExists(cleaned) ? `/${cleaned}` : null;
}
