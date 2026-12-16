import { HttpError, type FieldError } from "../../http/errors";

export type MenuInput = {
  label: string;
  href: string;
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

function readLabel(value: unknown, details: FieldError[]) {
  const label = String(value ?? "").trim();
  if (!label) details.push({ path: "label", message: "Нэр хоосон байж болохгүй" });
  else if (label.length > 80) details.push({ path: "label", message: "Нэр хэт урт байна" });
  return label;
}

function readHref(value: unknown, details: FieldError[]) {
  const href = String(value ?? "").trim();
  if (!href) details.push({ path: "href", message: "Холбоос хоосон байж болохгүй" });
  else if (href.length > 500) details.push({ path: "href", message: "Холбоос хэт урт байна" });
  else if (!/^(\/|https?:\/\/)/.test(href)) details.push({ path: "href", message: "Холбоос / эсвэл http хаягаар эхэлнэ" });
  return href;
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

export function parseMenu(value: unknown): MenuInput {
  const body = bodyOf(value);
  const details: FieldError[] = [];
  const label = readLabel(body.label, details);
  const href = readHref(body.href, details);
  const parentId = readParentId(body.parentId, details);
  const sortOrder = readSortOrder(body.sortOrder, details);
  if (details.length) reject(details);
  return { label, href, parentId, sortOrder };
}
