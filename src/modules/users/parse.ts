import { HttpError, type FieldError } from "../../http/errors";

function bodyOf(value: unknown) {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function reject(details: FieldError[]): never {
  throw new HttpError(400, "Оруулсан мэдээлэл буруу байна", details);
}

function readName(value: unknown, details: FieldError[]) {
  const name = String(value ?? "").trim();
  if (!name) details.push({ path: "name", message: "Нэр хоосон байж болохгүй" });
  else if (name.length > 80) details.push({ path: "name", message: "Нэр хэт урт байна" });
  return name;
}

function readEmail(value: unknown, details: FieldError[]) {
  const email = String(value ?? "").trim().toLowerCase();
  if (!email) details.push({ path: "email", message: "Имэйл хоосон байж болохгүй" });
  else if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) details.push({ path: "email", message: "Имэйл буруу байна" });
  return email;
}

function readPassword(value: unknown, details: FieldError[], required: boolean) {
  const password = String(value ?? "");
  if (!password) {
    if (required) details.push({ path: "password", message: "Нууц үг хоосон байж болохгүй" });
    return undefined;
  }
  if (password.length < 8) details.push({ path: "password", message: "Нууц үг хамгийн багадаа 8 тэмдэгт" });
  else if (password.length > 80) details.push({ path: "password", message: "Нууц үг хэт урт байна" });
  return password;
}

export function parseCreateUser(value: unknown) {
  const body = bodyOf(value);
  const details: FieldError[] = [];
  const name = readName(body.name, details);
  const email = readEmail(body.email, details);
  const password = readPassword(body.password, details, true);
  if (details.length || !password) reject(details);
  return { name, email, password };
}

export function parseUpdateUser(value: unknown) {
  const body = bodyOf(value);
  const details: FieldError[] = [];
  const name = readName(body.name, details);
  const email = readEmail(body.email, details);
  const password = readPassword(body.password, details, false);
  if (details.length) reject(details);
  return { name, email, password };
}
