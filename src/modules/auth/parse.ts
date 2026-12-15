import { HttpError, type FieldError } from "../../http/errors";

function bodyOf(value: unknown) {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function reject(details: FieldError[]): never {
  throw new HttpError(400, "Оруулсан мэдээлэл буруу байна", details);
}

export function parseLogin(value: unknown) {
  const body = bodyOf(value);
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const details: FieldError[] = [];

  if (!email) details.push({ path: "email", message: "Имэйл хоосон байж болохгүй" });
  else if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) details.push({ path: "email", message: "Имэйл буруу байна" });
  if (!password) details.push({ path: "password", message: "Нууц үг хоосон байж болохгүй" });
  else if (password.length > 80) details.push({ path: "password", message: "Нууц үг хэт урт байна" });
  if (details.length) reject(details);

  return { email, password };
}
