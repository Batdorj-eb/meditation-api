import { Router } from "express";
import { asyncHandler } from "../../http/asyncHandler";
import { commentInputSchema } from "./comments.schema";
import { createComment, listComments } from "./comments.service";

export const commentsRouter = Router({ mergeParams: true });

function articleId(value: string | undefined) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

commentsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const id = articleId(req.params.articleId);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    res.json({ data: await listComments(id) });
  }),
);

commentsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const id = articleId(req.params.articleId);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    const input = commentInputSchema.parse(req.body);
    res.status(201).json({ data: await createComment(id, input) });
  }),
);
