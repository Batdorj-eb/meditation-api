ALTER TABLE categories
  ADD COLUMN parent_id INTEGER,
  ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT categories_parent_fk FOREIGN KEY (parent_id) REFERENCES categories (id),
  ADD CONSTRAINT categories_parent_not_self CHECK (parent_id IS NULL OR parent_id <> id);

UPDATE categories SET sort_order = id;

CREATE INDEX categories_parent_idx ON categories (parent_id, sort_order);

CREATE TABLE menus (
  id SERIAL PRIMARY KEY,
  parent_id INTEGER,
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT menus_label_not_blank CHECK (length(btrim(label)) > 0),
  CONSTRAINT menus_href_not_blank CHECK (length(btrim(href)) > 0),
  CONSTRAINT menus_parent_fk FOREIGN KEY (parent_id) REFERENCES menus (id),
  CONSTRAINT menus_parent_not_self CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE INDEX menus_parent_idx ON menus (parent_id, sort_order);

INSERT INTO menus (label, href, sort_order) VALUES
  ('Нүүр', '/', 0),
  ('Бидний тухай', '/aboutus', 1),
  ('Мэдээлэл', '/information', 2),
  ('Холбоо барих', '/contactus', 3);
