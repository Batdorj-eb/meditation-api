import { Router } from "express";
import { asyncHandler } from "../../http/asyncHandler";
import { requireAuth } from "../auth/requireAuth";
import { createCategory, deleteCategory, getCategory, listCategories, updateCategory } from "./categories.service";
import { parseCategory } from "./parse";

export const categoriesRouter = Router();

function numericId(value: string | string[]) {
  const raw = Array.isArray(value) ? value[0] : value;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : 0;
}

categoriesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({ data: await listCategories() });
  }),
);

categoriesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    res.json({ data: await getCategory(id) });
  }),
);

categoriesRouter.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = parseCategory(req.body);
    res.status(201).json({ data: await createCategory(input) });
  }),
);

categoriesRouter.put(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    const input = parseCategory(req.body);
    res.json({ data: await updateCategory(id, input) });
  }),
);

categoriesRouter.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    await deleteCategory(id);
    res.status(204).send();
  }),
);
