# Prompts Library

Page: `portfolio/prompts.html` (`assets/prompts.js`, `assets/prompts.css`). API and MCP: `backend/src/prompts.js`, routed from `backend/src/index.js`.

## Data (D1, migrations 0007 and 0008)
`prompts`, `prompt_versions` (immutable history), `prompt_favorites`, `prompt_collections`, `prompt_collection_items`, `prompt_tokens` (SHA-256 of token only). 0008 seeds 20 public starter prompts (idempotent, `INSERT OR IGNORE`).

## REST
Public (no login): `GET /api/public/prompts?q=&category=&tag=&platform=&sort=`, `GET /api/public/prompts/:id` (public prompts only).
Signed in (same-origin cookie, writes need same-origin): `GET/POST /api/prompts`, `GET/PUT/DELETE /api/prompts/:id`, `GET /api/prompts/:id/versions`, `POST /api/prompts/:id/favorite`, `POST /api/prompts/:id/use`, `POST /api/prompts/import`, `GET /api/prompts/export`, `GET/POST/DELETE /api/prompts/tokens[/:id]`, `GET/POST/DELETE /api/prompts/collections[/:id]`, `PUT/DELETE /api/prompts/collections/:cid/:pid`.

Rules enforced server side: users see public prompts and their own; admins see all. Only admins publish or feature. A non-admin asking for `public` gets `draft` (approval queue in the Admin tab). Imports are validated, capped at 50, and land as drafts. Control and bidi characters are stripped. Creation is capped at 40 per user per day. Admin and published-content changes are written to `audit_logs`.

## Claude (MCP)
Endpoint `POST /api/mcp` (stateless JSON-RPC 2.0, Streamable HTTP), `Authorization: Bearer mpl_...`. Create a token on the page (Claude tab); it is shown once.
```
claude mcp add --transport http mosta-prompts https://<your-host>/api/mcp --header "Authorization: Bearer <token>"
```
Read tokens expose 5 tools; write tokens add `create_prompt` and `update_prompt`. `get_prompt` wraps text in a notice that it is untrusted stored content. Best-effort in-memory limit of 120 requests per minute per token. Optional skill: `portfolio/claude/mosta-prompts/SKILL.md`.

## External "Prompts Library" apps
No external service was identified, so nothing is synchronised. Use Export and Import JSON (`format: mosta-prompts/1`). Imported content is treated as untrusted.

## Tests
`node --test backend/tests/prompts.test.mjs` runs the migrations on SQLite and exercises permissions, versions, import/export, tokens and every MCP tool. Not tested here: a real Claude Code session against a deployed Worker.

## Deploy note
Merging to main applies migrations 0007 and 0008 to the production D1 (additive: new tables and starter rows only).
