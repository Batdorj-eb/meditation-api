import { pool } from "../../db/pool";
import { HttpError, notFound } from "../../http/errors";
import type { AdminUser } from "../auth/auth.service";
import { hashPassword } from "../auth/password";

type UserRow = AdminUser;

function isUniqueEmail(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

export async function listUsers() {
  const result = await pool.query<UserRow>("SELECT id, name, email FROM admin_users ORDER BY id");
  return result.rows;
}

export async function getUser(id: number) {
  const result = await pool.query<UserRow>("SELECT id, name, email FROM admin_users WHERE id = $1", [id]);
  const user = result.rows[0];
  if (!user) throw notFound("Хэрэглэгч олдсонгүй");
  return user;
}

export async function createUser(input: { name: string; email: string; password: string }) {
  try {
    const passwordHash = await hashPassword(input.password);
    const result = await pool.query<UserRow>(
      "INSERT INTO admin_users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [input.name, input.email, passwordHash],
    );
    return result.rows[0];
  } catch (error) {
    if (isUniqueEmail(error)) throw new HttpError(400, "Энэ имэйл бүртгэлтэй байна", [{ path: "email", message: "Энэ имэйл бүртгэлтэй байна" }]);
    throw error;
  }
}

export async function updateUser(id: number, input: { name: string; email: string; password?: string }) {
  await getUser(id);
  const passwordHash = input.password ? await hashPassword(input.password) : null;
  try {
    const result = await pool.query<UserRow>(
      `UPDATE admin_users
       SET name = $2, email = $3, password_hash = COALESCE($4, password_hash)
       WHERE id = $1
       RETURNING id, name, email`,
      [id, input.name, input.email, passwordHash],
    );
    return result.rows[0];
  } catch (error) {
    if (isUniqueEmail(error)) throw new HttpError(400, "Энэ имэйл бүртгэлтэй байна", [{ path: "email", message: "Энэ имэйл бүртгэлтэй байна" }]);
    throw error;
  }
}

export async function deleteUser(id: number, actorId: number) {
  if (id === actorId) throw new HttpError(400, "Өөрийн бүртгэлийг устгах боломжгүй");
  const count = await pool.query<{ count: number }>("SELECT COUNT(*)::int AS count FROM admin_users");
  if ((count.rows[0]?.count ?? 0) <= 1) throw new HttpError(400, "Сүүлийн админыг устгах боломжгүй");
  const result = await pool.query("DELETE FROM admin_users WHERE id = $1", [id]);
  if (!result.rowCount) throw notFound("Хэрэглэгч олдсонгүй");
}
