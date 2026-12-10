import { pool } from "../../db/pool";
import { HttpError, notFound } from "../../http/errors";
import type { CommentInput } from "./comments.schema";

export type Comment = {
  id: number;
  name: string;
  body: string;
  createdAt: string;
  parentId: number | null;
};

type CommentRow = {
  id: number;
  author_name: string;
  body: string;
  created_at: Date;
  parent_id: number | null;
};

function formatStamp(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ulaanbaatar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}.${part("month")}.${part("day")} ${part("hour")}:${part("minute")}`;
}

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    name: row.author_name,
    body: row.body,
    createdAt: formatStamp(row.created_at),
    parentId: row.parent_id,
  };
}

async function ensureArticle(articleId: number) {
  const result = await pool.query("SELECT 1 FROM articles WHERE id = $1", [articleId]);
  if (!result.rowCount) throw notFound();
}

export async function listComments(articleId: number) {
  await ensureArticle(articleId);
  const result = await pool.query<CommentRow>(
    `SELECT id, author_name, body, created_at, parent_id
     FROM comments
     WHERE article_id = $1
     ORDER BY created_at ASC, id ASC`,
    [articleId],
  );
  return result.rows.map(toComment);
}

async function replyParent(articleId: number, parentId: number) {
  const result = await pool.query<{ id: number; parent_id: number | null }>(
    "SELECT id, parent_id FROM comments WHERE id = $1 AND article_id = $2",
    [parentId, articleId],
  );
  const parent = result.rows[0];
  if (!parent) {
    throw new HttpError(400, "Хариулах сэтгэгдэл олдсонгүй", [{ path: "parentId", message: "Хариулах сэтгэгдэл олдсонгүй" }]);
  }
  return parent.parent_id ?? parent.id;
}

export async function createComment(articleId: number, input: CommentInput) {
  await ensureArticle(articleId);
  const parentId = input.parentId ? await replyParent(articleId, input.parentId) : null;
  const result = await pool.query<CommentRow>(
    `INSERT INTO comments (article_id, author_name, body, parent_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, author_name, body, created_at, parent_id`,
    [articleId, input.name, input.body, parentId],
  );
  return toComment(result.rows[0]);
}
