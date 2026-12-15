import { Router } from "express";
import { asyncHandler } from "../../http/asyncHandler";
import { requireAuth } from "../auth/requireAuth";
import { commentsRouter } from "../comments/comments.routes";
import { articleInputSchema, listQuerySchema } from "./articles.schema";
import { createArticle, deleteArticle, getArticle, listArticles, updateArticle } from "./articles.service";

export const articlesRouter = Router();

articlesRouter.use("/:articleId/comments", commentsRouter);

articlesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listQuerySchema.parse(req.query);
    const result = await listArticles(query);
    res.json(result);
  }),
);

articlesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    res.json({ data: await getArticle(id) });
  }),
);

articlesRouter.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = articleInputSchema.parse(req.body);
    const article = await createArticle(input);
    res.status(201).json({ data: article });
  }),
);

articlesRouter.put(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    const input = articleInputSchema.parse(req.body);
    res.json({ data: await updateArticle(id, input) });
  }),
);

articlesRouter.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    await deleteArticle(id);
    res.status(204).send();
  }),
);
