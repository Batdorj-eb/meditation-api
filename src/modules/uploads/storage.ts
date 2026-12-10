import { unlink } from "node:fs/promises";
import path from "node:path";

export const uploadsDir = path.resolve(process.cwd(), "uploads");

export function removeStoredUpload(image: string) {
  if (!image.startsWith("/uploads/")) return;
  const name = path.basename(image);
  if (name !== image.slice("/uploads/".length)) return;
  void unlink(path.join(uploadsDir, name)).catch(() => undefined);
}
