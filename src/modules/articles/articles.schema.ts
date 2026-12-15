import { z } from "zod";

const datePattern = /^\d{4}[.-]\d{2}[.-]\d{2}$/;

function isRealDate(value: string) {
  const iso = value.replace(/\./g, "-");
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export const articleInputSchema = z.object({
  title: z.string().trim().min(1, "Гарчиг хоосон байж болохгүй").max(300),
  date: z
    .string()
    .trim()
    .regex(datePattern, "Огноо YYYY.MM.DD хэлбэртэй байна")
    .refine(isRealDate, "Огноо буруу байна"),
  tag: z.string().trim().min(1, "Ангилал сонгоно уу").max(80),
  source: z.string().trim().max(200),
  sourceUrl: z.string().trim().max(2000),
  desc: z.string().trim().min(1, "Товч тайлбар хоосон байж болохгүй").max(2000),
  body: z
    .array(z.string().trim().min(1, "Мэдээний агуулга хоосон байж болохгүй"))
    .min(1, "Мэдээний агуулга хоосон байж болохгүй")
    .max(50),
  image: z
    .string()
    .trim()
    .min(1, "Зураг оруулна уу")
    .max(500)
    .refine((value) => /^\/(media|uploads)\/[A-Za-z0-9._-]+$/.test(value), "Зургийн зам буруу байна"),
  video: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || /^\/uploads\/[A-Za-z0-9._-]+$/.test(value), "Видеоны зам буруу байна")
    .optional()
    .default(""),
});

export const listQuerySchema = z.object({
  tag: z.string().trim().min(1).max(80).optional(),
  q: z.string().trim().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export type ArticleInput = z.infer<typeof articleInputSchema>;

export function toIsoDate(value: string) {
  return value.replace(/\./g, "-");
}
