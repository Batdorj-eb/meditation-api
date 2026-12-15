import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { stat, unlink } from "node:fs/promises";
import path from "node:path";
import { HttpError } from "../../http/errors";
import { uploadsDir } from "./storage";

const compressFrom = 8 * 1024 * 1024;

function run(command: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new HttpError(400, "Видеог шахахад хэт удаан боллоо"));
    }, 4 * 60 * 1000);
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = `${stderr}${chunk.toString()}`.slice(-2000);
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(stderr || `ffmpeg ${code}`));
    });
  });
}

async function ffmpegAvailable() {
  const command = process.env.FFMPEG_PATH || "ffmpeg";
  try {
    await run(command, ["-version"]);
    return command;
  } catch {
    return "";
  }
}

export async function prepareVideo(sourcePath: string) {
  const info = await stat(sourcePath);
  const extension = path.extname(sourcePath).toLowerCase();
  const alreadyWeb = extension === ".mp4" || extension === ".webm";
  if (info.size <= compressFrom && alreadyWeb) return `/uploads/${path.basename(sourcePath)}`;

  const ffmpeg = await ffmpegAvailable();
  if (!ffmpeg) {
    await unlink(sourcePath).catch(() => undefined);
    throw new HttpError(400, "8 МБ-аас том видеог шахах ffmpeg суугаагүй байна");
  }

  const outPath = path.join(uploadsDir, `${randomUUID()}.mp4`);
  try {
    await run(ffmpeg, [
      "-y",
      "-i",
      sourcePath,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-vf",
      "scale='min(1280,iw)':-2",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "28",
      "-c:a",
      "aac",
      "-b:a",
      "96k",
      "-movflags",
      "+faststart",
      outPath,
    ]);
  } catch (error) {
    await unlink(outPath).catch(() => undefined);
    await unlink(sourcePath).catch(() => undefined);
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "Видеог шахаж чадсангүй");
  }

  if (path.resolve(sourcePath) !== path.resolve(outPath)) await unlink(sourcePath).catch(() => undefined);
  return `/uploads/${path.basename(outPath)}`;
}
