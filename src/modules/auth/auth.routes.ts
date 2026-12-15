import { Router } from "express";
import { asyncHandler } from "../../http/asyncHandler";
import { login, logout } from "./auth.service";
import { parseLogin } from "./parse";
import { type AuthedRequest, requireAuth } from "./requireAuth";

export const authRouter = Router();

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const input = parseLogin(req.body);
    res.json({ data: await login(input.email, input.password) });
  }),
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ data: (req as AuthedRequest).admin });
  }),
);

authRouter.post(
  "/logout",
  requireAuth,
  asyncHandler(async (req, res) => {
    const header = req.header("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
    await logout(token);
    res.status(204).send();
  }),
);
