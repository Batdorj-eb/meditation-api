import { HttpError, type FieldError } from "../../http/errors";

export type CategoryInput = {
  name: string;
  parentId: number | null;
  sortOrder?: number;
};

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

function readParentId(value: unknown, details: FieldError[]) {
  if (value == null || value === "") return null;
  const id = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(id) || id <= 0) {
    details.push({ path: "parentId", message: "Эцэг буруу байна" });
    return null;
  }
  return id;
}

function readSortOrder(value: unknown, details: FieldError[]) {
  if (value == null || value === "") return undefined;
  const order = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(order) || order < 0 || order > 10000) {
    details.push({ path: "sortOrder", message: "Эрэмбэ 0-ээс 10000 хүртэл бүхэл тоо байна" });
    return undefined;
  }
  return order;
}

export function parseCategory(value: unknown): CategoryInput {
  const body = bodyOf(value);
  const details: FieldError[] = [];
  const name = readName(body.name, details);
  const parentId = readParentId(body.parentId, details);
  const sortOrder = readSortOrder(body.sortOrder, details);
  if (details.length) reject(details);
  return { name, parentId, sortOrder };
}
