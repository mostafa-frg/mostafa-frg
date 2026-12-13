-- Prompts Library. Schema and the 16 structural categories only: no prompts are inserted here.
-- Starter prompts are imported by an administrator from the admin screen (portfolio/assets/prompts-seed.json).
CREATE TABLE IF NOT EXISTS prompt_categories(
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id TEXT REFERENCES prompt_categories(id) ON DELETE SET NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS prompts(
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  category_id TEXT REFERENCES prompt_categories(id) ON DELETE SET NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  language TEXT NOT NULL DEFAULT '',
  framework TEXT NOT NULL DEFAULT '',
  task TEXT NOT NULL DEFAULT '',
  platforms TEXT NOT NULL DEFAULT '["claude"]',
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','published')),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK(visibility IN ('public','private')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK(featured IN (0,1)),
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK(usage_count>=0),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_prompts_listing ON prompts(status,visibility,updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category_id,status);
CREATE INDEX IF NOT EXISTS idx_prompts_author ON prompts(author_id);
CREATE TABLE IF NOT EXISTS prompt_versions(
  prompt_id TEXT NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  changed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  note TEXT NOT NULL DEFAULT '',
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
  created_at INTEGER NOT NULL,
  PRIMARY KEY(collection_id,prompt_id)
);
-- Access tokens for the MCP endpoint. Only the SHA-256 hash is stored; the token is shown once at creation.
CREATE TABLE IF NOT EXISTS prompt_api_tokens(
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  scope TEXT NOT NULL CHECK(scope IN ('read','write')),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1))
);
-- One counted copy per client and prompt per hour; stores a keyed hash of the address, never the address.
CREATE TABLE IF NOT EXISTS prompt_use_log(
  prompt_id TEXT NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  ip_hash TEXT NOT NULL,
  hour INTEGER NOT NULL,
  PRIMARY KEY(prompt_id,ip_hash,hour)
);
CREATE TABLE IF NOT EXISTS prompt_rate(
  key TEXT NOT NULL,
  win INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(key,win)
);
INSERT OR IGNORE INTO prompt_categories(id,name,sort) VALUES
 ('frontend','Frontend Development',1),('backend','Backend Development',2),('fullstack','Full-Stack Development',3),
 ('ui-ux','UI/UX Design',4),('3d-web','3D Web Development',5),('cybersecurity','Cybersecurity',6),
 ('networking','Networking',7),('linux-termux','Linux & Termux',8),('automation','Automation',9),
 ('ai-agents','AI Agents',10),('claude-code','Claude Code',11),('mcp-servers','MCP Servers',12),
 ('cloudflare','Cloudflare',13),('devops','DevOps',14),('debugging','Debugging',15),('code-review','Code Review',16);
