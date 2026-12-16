import { Router } from "express";
import { asyncHandler } from "../../http/asyncHandler";
import { requireAuth } from "../auth/requireAuth";
import { createMenu, deleteMenu, getMenu, listMenus, updateMenu } from "./menus.service";
import { parseMenu } from "./parse";

export const menusRouter = Router();

function numericId(value: string | string[]) {
  const raw = Array.isArray(value) ? value[0] : value;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : 0;
}

menusRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({ data: await listMenus() });
  }),
);

menusRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    res.json({ data: await getMenu(id) });
  }),
);

menusRouter.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = parseMenu(req.body);
    res.status(201).json({ data: await createMenu(input) });
  }),
);

menusRouter.put(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    const input = parseMenu(req.body);
    res.json({ data: await updateMenu(id, input) });
  }),
);

menusRouter.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    await deleteMenu(id);
    res.status(204).send();
  }),
);
