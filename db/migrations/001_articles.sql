CREATE TABLE articles (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  published_on DATE NOT NULL,
  tag TEXT NOT NULL,
  source TEXT NOT NULL,
  source_url TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT[] NOT NULL,
  image TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT articles_title_not_blank CHECK (length(btrim(title)) > 0),
  CONSTRAINT articles_body_not_empty CHECK (cardinality(body) > 0)
);

CREATE INDEX articles_published_on_idx ON articles (published_on DESC, id DESC);
CREATE INDEX articles_tag_idx ON articles (tag);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER articles_set_updated_at
BEFORE UPDATE ON articles
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
