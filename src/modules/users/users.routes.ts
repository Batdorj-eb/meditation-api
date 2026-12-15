import { Router } from "express";
import { asyncHandler } from "../../http/asyncHandler";
import { type AuthedRequest, requireAuth } from "../auth/requireAuth";
import { parseCreateUser, parseUpdateUser } from "./parse";
import { createUser, deleteUser, getUser, listUsers, updateUser } from "./users.service";

export const usersRouter = Router();

usersRouter.use(requireAuth);

function numericId(value: string | string[]) {
  const raw = Array.isArray(value) ? value[0] : value;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : 0;
}

usersRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({ data: await listUsers() });
  }),
);

usersRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = parseCreateUser(req.body);
    res.status(201).json({ data: await createUser(input) });
  }),
);

usersRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    res.json({ data: await getUser(id) });
  }),
);

usersRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    const input = parseUpdateUser(req.body);
    res.json({ data: await updateUser(id, input) });
  }),
);

usersRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = numericId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Дугаар буруу байна" });
      return;
    }
    await deleteUser(id, (req as AuthedRequest).admin.id);
    res.status(204).send();
  }),
);
