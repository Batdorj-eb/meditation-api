import { pool } from "../../db/pool";
import { assertValidParent, nextSortOrder } from "../../db/tree";
import { HttpError, notFound } from "../../http/errors";
import type { CategoryInput } from "./parse";

export type Category = {
  id: number;
  name: string;
  parentId: number | null;
  sortOrder: number;
};

type CategoryRow = {
  id: number;
  name: string;
  parent_id: number | null;
  sort_order: number;
};

function isUnique(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    parentId: row.parent_id,
    sortOrder: row.sort_order,
  };
}

export async function listCategories() {
  const result = await pool.query<CategoryRow>("SELECT id, name, parent_id, sort_order FROM categories ORDER BY sort_order, id");
  return result.rows.map(toCategory);
}

export async function getCategory(id: number) {
  const result = await pool.query<CategoryRow>("SELECT id, name, parent_id, sort_order FROM categories WHERE id = $1", [id]);
  const row = result.rows[0];
  if (!row) throw notFound("Ангилал олдсонгүй");
  return toCategory(row);
}

export async function createCategory(input: CategoryInput) {
  await assertValidParent("categories", input.parentId);
  const sortOrder = input.sortOrder ?? (await nextSortOrder("categories", input.parentId));
  try {
    const result = await pool.query<CategoryRow>(
      `INSERT INTO categories (name, parent_id, sort_order)
       VALUES ($1, $2, $3)
       RETURNING id, name, parent_id, sort_order`,
      [input.name, input.parentId, sortOrder],
    );
    return toCategory(result.rows[0]);
  } catch (error) {
    if (isUnique(error)) throw new HttpError(400, "Энэ нэртэй ангилал байна", [{ path: "name", message: "Энэ нэртэй ангилал байна" }]);
    throw error;
  }
}

export async function updateCategory(id: number, input: CategoryInput) {
  await getCategory(id);
  await assertValidParent("categories", input.parentId, id);
  const sortOrder = input.sortOrder ?? (await nextSortOrder("categories", input.parentId));
  try {
    const result = await pool.query<CategoryRow>(
      `UPDATE categories
       SET name = $2, parent_id = $3, sort_order = $4
       WHERE id = $1
       RETURNING id, name, parent_id, sort_order`,
      [id, input.name, input.parentId, sortOrder],
    );
    return toCategory(result.rows[0]);
  } catch (error) {
    if (isUnique(error)) throw new HttpError(400, "Энэ нэртэй ангилал байна", [{ path: "name", message: "Энэ нэртэй ангилал байна" }]);
    throw error;
  }
}

export async function deleteCategory(id: number) {
  const children = await pool.query("SELECT 1 FROM categories WHERE parent_id = $1 LIMIT 1", [id]);
  if (children.rowCount) throw new HttpError(400, "Эхлээд дэд ангиллыг устгана уу");
  const used = await pool.query("SELECT 1 FROM articles WHERE category_id = $1 LIMIT 1", [id]);
  if (used.rowCount) throw new HttpError(400, "Энэ ангилалд мэдээ байгаа тул устгах боломжгүй");
  const result = await pool.query("DELETE FROM categories WHERE id = $1", [id]);
  if (!result.rowCount) throw notFound("Ангилал олдсонгүй");
}
