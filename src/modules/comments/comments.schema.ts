import { z } from "zod";

export const commentInputSchema = z.object({
  name: z.string().trim().min(1, "Нэр хоосон байж болохгүй").max(80, "Нэр хэт урт байна"),
  body: z.string().trim().min(1, "Сэтгэгдэл хоосон байж болохгүй").max(2000, "Сэтгэгдэл хэт урт байна"),
  parentId: z.number().int().positive().optional(),
});

export type CommentInput = z.infer<typeof commentInputSchema>;
