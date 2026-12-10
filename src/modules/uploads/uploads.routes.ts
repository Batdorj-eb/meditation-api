import { randomUUID } from "node:crypto";
import { mkdir, open, unlink } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "../../http/asyncHandler";
import { HttpError } from "../../http/errors";
import { uploadsDir } from "./storage";

const extensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

void mkdir(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename(_req, file, callback) {
      const extension = extensions[file.mimetype] ?? "";
      callback(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!extensions[file.mimetype]) {
      callback(new HttpError(400, "Зөвхөн JPG, PNG, WEBP, GIF зураг оруулна"));
      return;
    }
    callback(null, true);
  },
});

function looksLikeImage(bytes: Buffer) {
  if (bytes.length < 12) return false;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  if (bytes.subarray(0, 4).toString("ascii") === "GIF8") return true;
  return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
}

async function hasImageSignature(filePath: string) {
  const handle = await open(filePath, "r");
  try {
    const bytes = Buffer.alloc(12);
    await handle.read(bytes, 0, 12, 0);
    return looksLikeImage(bytes);
  } finally {
    await handle.close();
  }
}

export const uploadsRouter = Router();

uploadsRouter.post(
  "/",
  upload.single("file"),
  asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) throw new HttpError(400, "Зураг оруулна уу");

    const valid = await hasImageSignature(file.path);
    if (!valid) {
      await unlink(file.path).catch(() => undefined);
      throw new HttpError(400, "Зургийн файл буруу байна");
    }

    res.status(201).json({ data: { path: `/uploads/${path.basename(file.filename)}` } });
  }),
);
