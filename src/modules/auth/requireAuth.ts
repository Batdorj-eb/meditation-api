import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../../http/errors";
import { userFromToken, type AdminUser } from "./auth.service";

export type AuthedRequest = Request & { admin: AdminUser };

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.header("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
    if (!token) throw new HttpError(401, "Нэвтрэх шаардлагатай");
    const admin = await userFromToken(token);
    if (!admin) throw new HttpError(401, "Нэвтрэх шаардлагатай");
    (req as AuthedRequest).admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}
