CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  CONSTRAINT categories_name_not_blank CHECK (length(btrim(name)) > 0)
);

INSERT INTO categories (name) VALUES ('Эрүүл мэнд'), ('Бясалгал');

ALTER TABLE articles ADD COLUMN category_id INTEGER;

UPDATE articles AS article
SET category_id = category.id
FROM categories AS category
WHERE article.tag = category.name;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM articles WHERE category_id IS NULL) THEN
    RAISE EXCEPTION 'articles have a tag outside the categories table';
  END IF;
END $$;

ALTER TABLE articles ALTER COLUMN category_id SET NOT NULL;

ALTER TABLE articles
  ADD CONSTRAINT articles_category_id_fkey
  FOREIGN KEY (category_id) REFERENCES categories (id);

DROP INDEX articles_tag_idx;

ALTER TABLE articles DROP COLUMN tag;

CREATE INDEX articles_category_id_idx ON articles (category_id);
