import { pool } from "./pool";
import { seedArticles } from "./seed-data";

async function seed() {
  const existing = await pool.query<{ count: number }>("SELECT COUNT(*)::int AS count FROM articles");
  if ((existing.rows[0]?.count ?? 0) > 0) {
    console.log("articles already has rows, seed skipped");
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const article of seedArticles) {
      await client.query(
        `INSERT INTO articles (id, title, published_on, category_id, source, source_url, summary, body, image)
         VALUES ($1, $2, $3, (SELECT id FROM categories WHERE name = $4), $5, $6, $7, $8, $9)`,
        [article.id, article.title, article.date, article.tag, article.source, article.sourceUrl, article.desc, article.body, article.image],
      );
    }
    await client.query(`SELECT setval(pg_get_serial_sequence('articles', 'id'), (SELECT MAX(id) FROM articles))`);
    await client.query("COMMIT");
    console.log(`seeded ${seedArticles.length} articles`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .then(() => pool.end())
  .catch(async (error: unknown) => {
    console.error(error);
    await pool.end();
    process.exit(1);
  });
