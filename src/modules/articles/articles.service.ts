import type { ArticleInput } from "./articles.schema";
import { toIsoDate } from "./articles.schema";
import { pool } from "../../db/pool";
import { HttpError, notFound } from "../../http/errors";
import { removeStoredUpload } from "../uploads/storage";

export type Article = {
  id: number;
  title: string;
  date: string;
  tag: string;
  source: string;
  sourceUrl: string;
  desc: string;
  body: string[];
  image: string;
  video: string;
};

type ArticleRow = {
  id: number;
  title: string;
  published_on: string | Date;
  tag: string;
  source: string;
  source_url: string;
  summary: string;
  body: string[];
  image: string;
  video: string | null;
};

const columns = `a.id, a.title, a.published_on, c.name AS tag, a.source, a.source_url, a.summary, a.body, a.image, a.video`;
const fromArticles = `FROM articles a JOIN categories c ON c.id = a.category_id`;

async function categoryId(name: string) {
  const result = await pool.query<{ id: number }>("SELECT id FROM categories WHERE name = $1", [name]);
  const id = result.rows[0]?.id;
  if (!id) throw new HttpError(400, "Ангилал олдсонгүй", [{ path: "tag", message: "Ангилал олдсонгүй" }]);
  return id;
}

function formatDate(value: string | Date) {
  if (value instanceof Date) {
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${value.getFullYear()}.${month}.${day}`;
  }
  return String(value).slice(0, 10).replace(/-/g, ".");
}

function toArticle(row: ArticleRow): Article {
  return {
    id: row.id,
    title: row.title,
    date: formatDate(row.published_on),
    tag: row.tag,
    source: row.source,
    sourceUrl: row.source_url,
    desc: row.summary,
    body: row.body,
    image: row.image,
    video: row.video ?? "",
  };
}

function likePattern(value: string) {
  return `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export async function listArticles(query: { tag?: string; q?: string; limit: number; offset: number }) {
  const pattern = query.q ? likePattern(query.q) : null;
  const filters = `
    WHERE ($1::text IS NULL OR c.name = $1)
      AND ($2::text IS NULL OR a.title ILIKE $2 ESCAPE '\\' OR a.summary ILIKE $2 ESCAPE '\\')
  `;
  const params = [query.tag ?? null, pattern];

  const [items, count] = await Promise.all([
    pool.query<ArticleRow>(
      `SELECT ${columns} ${fromArticles} ${filters} ORDER BY a.published_on DESC, a.id DESC LIMIT $3 OFFSET $4`,
      [...params, query.limit, query.offset],
    ),
    pool.query<{ total: number }>(`SELECT COUNT(*)::int AS total ${fromArticles} ${filters}`, params),
  ]);

  return {
    data: items.rows.map(toArticle),
    total: count.rows[0]?.total ?? 0,
  };
}

export async function getArticle(id: number) {
  const result = await pool.query<ArticleRow>(`SELECT ${columns} ${fromArticles} WHERE a.id = $1`, [id]);
  const row = result.rows[0];
  if (!row) throw notFound();
  return toArticle(row);
}

export async function createArticle(input: ArticleInput) {
  const category = await categoryId(input.tag);
  const result = await pool.query<{ id: number }>(
    `INSERT INTO articles (title, published_on, category_id, source, source_url, summary, body, image, video)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [input.title, toIsoDate(input.date), category, input.source, input.sourceUrl, input.desc, input.body, input.image, input.video || null],
  );
  return getArticle(result.rows[0].id);
}

export async function updateArticle(id: number, input: ArticleInput) {
  const current = await getArticle(id);
  const category = await categoryId(input.tag);
  const result = await pool.query(
    `UPDATE articles
     SET title = $2, published_on = $3, category_id = $4, source = $5, source_url = $6, summary = $7, body = $8, image = $9, video = $10
     WHERE id = $1`,
    [id, input.title, toIsoDate(input.date), category, input.source, input.sourceUrl, input.desc, input.body, input.image, input.video || null],
  );
  if (!result.rowCount) throw notFound();
  if (current.image !== input.image) removeStoredUpload(current.image);
  if (current.video !== input.video) removeStoredUpload(current.video);
  return getArticle(id);
}

export async function deleteArticle(id: number) {
  const current = await getArticle(id);
  const result = await pool.query("DELETE FROM articles WHERE id = $1", [id]);
  if (!result.rowCount) throw notFound();
  removeStoredUpload(current.image);
  if (current.video) removeStoredUpload(current.video);
}
