-- Prompts Library: prompts, immutable version history, favorites, collections and API tokens for Claude (MCP).
CREATE TABLE IF NOT EXISTS prompts(
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  platforms TEXT NOT NULL DEFAULT '["claude"]',
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author TEXT NOT NULL DEFAULT 'MOSTA',
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK(visibility IN('public','private','draft')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK(featured IN(0,1)),
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK(usage_count>=0),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_prompts_visibility ON prompts(visibility,category,updated_at);
CREATE INDEX IF NOT EXISTS idx_prompts_author ON prompts(author_id,updated_at);
CREATE TABLE IF NOT EXISTS prompt_versions(
  prompt_id TEXT NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  editor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(prompt_id,version)
);
CREATE TABLE IF NOT EXISTS prompt_favorites(
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt_id TEXT NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(user_id,prompt_id)
);
CREATE TABLE IF NOT EXISTS prompt_collections(
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_prompt_collections_user ON prompt_collections(user_id);
CREATE TABLE IF NOT EXISTS prompt_collection_items(
  collection_id TEXT NOT NULL REFERENCES prompt_collections(id) ON DELETE CASCADE,
  prompt_id TEXT NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  PRIMARY KEY(collection_id,prompt_id)
);
-- Only a SHA-256 of the token is stored; the secret is shown once at creation.
CREATE TABLE IF NOT EXISTS prompt_tokens(
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  scope TEXT NOT NULL CHECK(scope IN('read','write')),
  created_at INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN(0,1))
);
CREATE INDEX IF NOT EXISTS idx_prompt_tokens_user ON prompt_tokens(user_id);
