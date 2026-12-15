import { randomBytes } from "node:crypto";
import { pool } from "../../db/pool";
import { HttpError } from "../../http/errors";
import { hashPassword, verifyPassword } from "./password";

export type AdminUser = {
  id: number;
  name: string;
  email: string;
};

const sessionMs = 7 * 24 * 60 * 60 * 1000;

export async function ensureFirstAdmin() {
  const existing = await pool.query("SELECT 1 FROM admin_users LIMIT 1");
  if (existing.rowCount) return;
  const passwordHash = await hashPassword("Amsgal2026");
  await pool.query("INSERT INTO admin_users (name, email, password_hash) VALUES ($1, $2, $3)", ["Админ", "admin@amsgal.mn", passwordHash]);
}

export async function login(email: string, password: string) {
  const result = await pool.query<{ id: number; name: string; email: string; password_hash: string }>(
    "SELECT id, name, email, password_hash FROM admin_users WHERE email = $1",
    [email],
  );
  const row = result.rows[0];
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    throw new HttpError(401, "Имэйл эсвэл нууц үг буруу байна");
  }

  const token = randomBytes(32).toString("base64url");
  await pool.query("INSERT INTO admin_sessions (token, user_id, expires_at) VALUES ($1, $2, $3)", [token, row.id, new Date(Date.now() + sessionMs)]);
  return { token, user: { id: row.id, name: row.name, email: row.email } };
}

export async function userFromToken(token: string) {
  const result = await pool.query<AdminUser>(
    `SELECT u.id, u.name, u.email
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > now()`,
    [token],
  );
  return result.rows[0] ?? null;
}

export async function logout(token: string) {
  await pool.query("DELETE FROM admin_sessions WHERE token = $1", [token]);
}
