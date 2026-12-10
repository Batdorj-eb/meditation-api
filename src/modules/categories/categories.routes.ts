import { Router } from "express";
import { pool } from "../../db/pool";
import { asyncHandler } from "../../http/asyncHandler";

export const categoriesRouter = Router();

categoriesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const result = await pool.query<{ id: number; name: string }>(
      "SELECT id, name FROM categories ORDER BY id",
    );
    res.json({ data: result.rows });
  }),
);
