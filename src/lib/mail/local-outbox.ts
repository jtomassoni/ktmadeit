import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type LocalMail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  createdAt: string;
};

const OUTBOX_DIR = path.join(process.cwd(), ".local-mail");

export async function writeLocalMail(message: Omit<LocalMail, "createdAt">) {
  await mkdir(OUTBOX_DIR, { recursive: true });
  const createdAt = new Date().toISOString();
  const filename = `${createdAt.replaceAll(":", "-")}-${Math.random().toString(36).slice(2, 8)}.json`;
  const payload: LocalMail = { ...message, createdAt };
  await writeFile(path.join(OUTBOX_DIR, filename), JSON.stringify(payload, null, 2));
  console.info(`[local-mail] ${message.subject} -> ${message.to}`);
  if (message.text) {
    console.info(message.text);
  }
  return payload;
}
