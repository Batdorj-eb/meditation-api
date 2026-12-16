import { pool } from "../../db/pool";
import { assertValidParent, nextSortOrder } from "../../db/tree";
import { HttpError, notFound } from "../../http/errors";
import type { MenuInput } from "./parse";

export type MenuItem = {
  id: number;
  label: string;
  href: string;
  parentId: number | null;
  sortOrder: number;
};

type MenuRow = {
  id: number;
  label: string;
  href: string;
  parent_id: number | null;
  sort_order: number;
};

function toMenu(row: MenuRow): MenuItem {
  return {
    id: row.id,
    label: row.label,
    href: row.href,
    parentId: row.parent_id,
    sortOrder: row.sort_order,
  };
}

export async function listMenus() {
  const result = await pool.query<MenuRow>("SELECT id, label, href, parent_id, sort_order FROM menus ORDER BY sort_order, id");
  return result.rows.map(toMenu);
}

export async function getMenu(id: number) {
  const result = await pool.query<MenuRow>("SELECT id, label, href, parent_id, sort_order FROM menus WHERE id = $1", [id]);
  const row = result.rows[0];
  if (!row) throw notFound("Цэс олдсонгүй");
  return toMenu(row);
}

export async function createMenu(input: MenuInput) {
  await assertValidParent("menus", input.parentId);
  const sortOrder = input.sortOrder ?? (await nextSortOrder("menus", input.parentId));
  const result = await pool.query<MenuRow>(
    `INSERT INTO menus (label, href, parent_id, sort_order)
     VALUES ($1, $2, $3, $4)
     RETURNING id, label, href, parent_id, sort_order`,
    [input.label, input.href, input.parentId, sortOrder],
  );
  return toMenu(result.rows[0]);
}

export async function updateMenu(id: number, input: MenuInput) {
  await getMenu(id);
  await assertValidParent("menus", input.parentId, id);
  const sortOrder = input.sortOrder ?? (await nextSortOrder("menus", input.parentId));
  const result = await pool.query<MenuRow>(
    `UPDATE menus
     SET label = $2, href = $3, parent_id = $4, sort_order = $5
     WHERE id = $1
     RETURNING id, label, href, parent_id, sort_order`,
    [id, input.label, input.href, input.parentId, sortOrder],
  );
  return toMenu(result.rows[0]);
}

export async function deleteMenu(id: number) {
  const children = await pool.query("SELECT 1 FROM menus WHERE parent_id = $1 LIMIT 1", [id]);
  if (children.rowCount) throw new HttpError(400, "Эхлээд дэд цэсийг устгана уу");
  const result = await pool.query("DELETE FROM menus WHERE id = $1", [id]);
  if (!result.rowCount) throw notFound("Цэс олдсонгүй");
}
