import type { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { HttpError } from "../http/errors";

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Хаяг олдсонгүй" });
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: "Оруулсан мэдээлэл буруу байна",
      details: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof MulterError) {
    const tooBig = error.code === "LIMIT_FILE_SIZE";
    const message = tooBig ? (error.field === "video" ? "Видео 80 МБ-аас бага байна" : "Зураг 5 МБ-аас бага байна") : "Файл хуулж чадсангүй";
    res.status(400).json({ error: message });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({
      error: error.message,
      ...(error.details.length ? { details: error.details } : {}),
    });
    return;
  }

  if (isDatabaseConnectionError(error)) {
    console.error(error);
    res.status(503).json({ error: "Өгөгдлийн сантай холбогдож чадсангүй" });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Серверийн алдаа гарлаа" });
}

const databaseCodes = new Set(["28P01", "28000", "3D000", "57P03", "ECONNREFUSED", "ENOTFOUND"]);

function isDatabaseConnectionError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && databaseCodes.has(String(error.code));
}
