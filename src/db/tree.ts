import { pool } from "./pool";
import { HttpError } from "../http/errors";

const tables = {
  categories: "categories",
  menus: "menus",
} as const;

export async function assertValidParent(table: keyof typeof tables, parentId: number | null, selfId?: number) {
  if (parentId == null) return;
  if (selfId != null && parentId === selfId) {
    throw new HttpError(400, "Өөрийгөө эцэг болгож болохгүй", [{ path: "parentId", message: "Өөрийгөө эцэг болгож болохгүй" }]);
  }

  const name = tables[table];
  const result = await pool.query<{ id: number }>(
    `WITH RECURSIVE chain AS (
       SELECT id, parent_id FROM ${name} WHERE id = $1
       UNION ALL
       SELECT node.id, node.parent_id
       FROM ${name} AS node
       INNER JOIN chain ON node.id = chain.parent_id
     )
     SELECT id FROM chain`,
    [parentId],
  );

  if (result.rows.length === 0) {
    throw new HttpError(400, "Эцэг олдсонгүй", [{ path: "parentId", message: "Эцэг олдсонгүй" }]);
  }
  if (selfId != null && result.rows.some((row) => row.id === selfId)) {
    throw new HttpError(400, "Дэд мөрөө эцэг болгож болохгүй", [{ path: "parentId", message: "Дэд мөрөө эцэг болгож болохгүй" }]);
  }
}

export async function nextSortOrder(table: keyof typeof tables, parentId: number | null) {
  const name = tables[table];
  const result = await pool.query<{ next: number }>(
    `SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM ${name} WHERE parent_id IS NOT DISTINCT FROM $1`,
    [parentId],
  );
  return result.rows[0]?.next ?? 0;
}
